import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const areaId = Number(id);
  if (!Number.isInteger(areaId) || areaId <= 0) {
    return NextResponse.json({ error: "잘못된 id입니다" }, { status: 400 });
  }

  try {
    const [areaRows] = await pool.query<RowDataPacket[]>(
      `SELECT a.id, a.name,
              COUNT(c.id) AS total,
              MAX(c.caught_at) AS last_caught_at,
              MAX(c.length_cm) AS max_length_cm
       FROM areas a
       LEFT JOIN catches c ON c.area_id = a.id
       WHERE a.id = ?
       GROUP BY a.id`,
      [areaId],
    );
    if (areaRows.length === 0) {
      return NextResponse.json(
        { error: "존재하지 않는 구역입니다" },
        { status: 404 },
      );
    }

    const [speciesRows] = await pool.query<RowDataPacket[]>(
      `SELECT COALESCE(s.name, '어종 미상') AS name, COUNT(*) AS cnt
       FROM catches c
       LEFT JOIN species s ON s.id = c.species_id
       WHERE c.area_id = ?
       GROUP BY s.id, s.name
       ORDER BY cnt DESC, name`,
      [areaId],
    );

    return NextResponse.json({
      ...areaRows[0],
      species: speciesRows.map((r) => ({ name: r.name, count: r.cnt })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 },
    );
  }
}
