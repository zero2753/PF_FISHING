import { NextResponse, connection } from "next/server";
import { randomUUID } from "node:crypto";
import { writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { isReadOnly } from "@/lib/config";
import { PHOTO_DIR, ensurePhotoDir } from "@/lib/storage";
import { processImage } from "@/lib/images";

const MAX_FILES = 10;
const MAX_BYTES = 10 * 1024 * 1024;

const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "날짜는 YYYY-MM-DD 형식이어야 합니다")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "존재하지 않는 날짜입니다");

const fieldsSchema = z.object({
  caught_at: dateStr,
  species_id: z.coerce.number().int().positive().optional(),
  location: z.string().max(100).optional(),
  length_cm: z.coerce.number().min(0).max(999.9).optional(),
  memo: z.string().max(2000).optional(),
});

// 이미지 파일(jpg, png, webp)만 허용하고, 업로드 시 WebP로 변환
export async function POST(req: Request) {
  if (isReadOnly()) {
    return NextResponse.json(
      { error: "현재 조회 전용 모드입니다" },
      { status: 403 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "잘못된 요청 형식입니다" },
      { status: 400 },
    );
  }

  // 빈 문자열은 "값 없음"으로 취급
  const get = (key: string) => {
    const v = form.get(key);
    return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
  };

  const parsed = fieldsSchema.safeParse({
    caught_at: get("caught_at"),
    species_id: get("species_id"),
    location: get("location"),
    length_cm: get("length_cm"),
    memo: get("memo"),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  const files = form
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_FILES) {
    return NextResponse.json(
      { error: `사진은 최대 ${MAX_FILES}장까지 올릴 수 있습니다` },
      { status: 400 },
    );
  }
  if (files.some((f) => f.size > MAX_BYTES)) {
    return NextResponse.json(
      { error: "사진 한 장은 10MB 이하여야 합니다" },
      { status: 400 },
    );
  }

  // 1) 모든 사진을 먼저 검증·변환 (한 장씩 차례로)
  const processed: { photo: Buffer; thumb: Buffer }[] = [];
  try {
    for (const f of files) {
      processed.push(await processImage(Buffer.from(await f.arrayBuffer())));
    }
  } catch {
    return NextResponse.json(
      { error: "이미지 파일(jpg, png, webp)만 올릴 수 있습니다" },
      { status: 400 },
    );
  }

  // 2) 파일 저장 → 3) DB 저장
  await ensurePhotoDir();
  const written: string[] = [];
  const saved: { file: string; thumb: string }[] = [];

  try {
    for (const p of processed) {
      const id = randomUUID(); // 사용자가 준 파일명은 쓰지 않음
      const file = `${id}.webp`;
      const thumb = `${id}_t.webp`;
      await writeFile(path.join(PHOTO_DIR, file), p.photo);
      written.push(file);
      await writeFile(path.join(PHOTO_DIR, thumb), p.thumb);
      written.push(thumb);
      saved.push({ file, thumb });
    }

    const d = parsed.data;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.query<ResultSetHeader>(
        "INSERT INTO catches (species_id, caught_at, location, length_cm, memo) VALUES (?, ?, ?, ?, ?)",
        [
          d.species_id ?? null,
          d.caught_at,
          d.location ?? null,
          d.length_cm ?? null,
          d.memo ?? null,
        ],
      );
      const catchId = result.insertId;
      for (const s of saved) {
        // uploaded_at은 DB가 자동으로 기록
        await conn.query(
          "INSERT INTO catch_photos (catch_id, file_name, thumb_name) VALUES (?, ?, ?)",
          [catchId, s.file, s.thumb],
        );
      }
      await conn.commit();
      return NextResponse.json(
        { id: catchId, photos: saved.length },
        { status: 201 },
      );
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  } catch (e) {
    // 실패하면 이미 저장한 파일을 정리
    await Promise.all(
      written.map((n) => unlink(path.join(PHOTO_DIR, n)).catch(() => {})),
    );
    if ((e as { code?: string }).code === "ER_NO_REFERENCED_ROW_2") {
      return NextResponse.json(
        { error: "존재하지 않는 어종입니다" },
        { status: 400 },
      );
    }
    console.error(e);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 },
    );
  }
}

const PAGE_SIZE = 24;

export async function GET(req: Request) {
  await connection();
  const params = new URL(req.url).searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);

  // 조건을 모아서 WHERE를 만든다 (값은 ?로 바인딩)
  const conditions: string[] = [];
  const filterValues: number[] = [];

  const speciesParam = params.get("species");
  if (speciesParam === "unknown") {
    conditions.push("c.species_id IS NULL");
  } else if (speciesParam) {
    const sid = Number(speciesParam);
    if (!Number.isInteger(sid) || sid <= 0) {
      return NextResponse.json({ error: "잘못된 어종입니다" }, { status: 400 });
    }
    conditions.push("c.species_id = ?");
    filterValues.push(sid);
  }

  const areaParam = params.get("area");
  if (areaParam) {
    const aid = Number(areaParam);
    if (!Number.isInteger(aid) || aid <= 0) {
      return NextResponse.json({ error: "잘못된 구역입니다" }, { status: 400 });
    }
    conditions.push("c.area_id = ?");
    filterValues.push(aid);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.id, c.caught_at, c.location, c.length_cm, c.memo, c.created_at,
              s.id AS species_id, s.name AS species_name,
              s.min_length_cm AS species_min_length_cm,
              s.length_type AS species_length_type,
              s.closed_start AS species_closed_start,
              s.closed_end AS species_closed_end,
              c.area_id, ar.name AS area_name
       FROM catches c
       LEFT JOIN species s ON s.id = c.species_id
       LEFT JOIN areas ar ON ar.id = c.area_id
       ${where}
       ORDER BY c.caught_at DESC, c.id DESC
       LIMIT ? OFFSET ?`,
      [...filterValues, PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
    );

    const hasMore = rows.length > PAGE_SIZE;
    const catches = rows.slice(0, PAGE_SIZE);

    const photosByCatch = new Map<
      number,
      { id: number; url: string; thumbUrl: string; uploaded_at: string }[]
    >();

    if (catches.length > 0) {
      const [photoRows] = await pool.query<RowDataPacket[]>(
        `SELECT id, catch_id, file_name, thumb_name, uploaded_at
         FROM catch_photos
         WHERE catch_id IN (?)
         ORDER BY id`,
        [catches.map((c) => c.id)],
      );
      for (const p of photoRows) {
        const list = photosByCatch.get(p.catch_id) ?? [];
        list.push({
          id: p.id,
          url: `/api/photos/${p.file_name}`,
          thumbUrl: `/api/photos/${p.thumb_name}`,
          uploaded_at: p.uploaded_at,
        });
        photosByCatch.set(p.catch_id, list);
      }
    }

    return NextResponse.json({
      items: catches.map((c) => ({
        ...c,
        photos: photosByCatch.get(c.id) ?? [],
      })),
      hasMore,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "데이터를 불러오지 못했습니다" },
      { status: 500 },
    );
  }
}
