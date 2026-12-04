import { NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { isReadOnly } from "@/lib/config";
import { PHOTO_DIR, PHOTO_NAME_PATTERN } from "@/lib/storage";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (isReadOnly()) {
    return NextResponse.json(
      { error: "현재 조회 전용 모드입니다" },
      { status: 403 },
    );
  }

  const { id } = await params;
  const catchId = Number(id);
  if (!Number.isInteger(catchId) || catchId <= 0) {
    return NextResponse.json({ error: "잘못된 id입니다" }, { status: 400 });
  }

  try {
    // 1) 지우기 전에 사진 파일 이름을 먼저 확보
    const [photos] = await pool.query<RowDataPacket[]>(
      "SELECT file_name, thumb_name FROM catch_photos WHERE catch_id = ?",
      [catchId],
    );

    // 2) DB에서 기록 삭제 (catch_photos 행은 ON DELETE CASCADE로 함께 삭제됨)
    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM catches WHERE id = ?",
      [catchId],
    );
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "존재하지 않는 기록입니다" },
        { status: 404 },
      );
    }

    // 3) 디스크의 사진 파일 삭제 (실패해도 기록 삭제는 끝났으므로 무시)
    const names = photos.flatMap(
      (p) => [p.file_name, p.thumb_name] as string[],
    );
    await Promise.all(
      names
        .filter((n) => PHOTO_NAME_PATTERN.test(n))
        .map((n) => unlink(path.join(PHOTO_DIR, n)).catch(() => {})),
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 },
    );
  }
}
