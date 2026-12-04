import { NextResponse, connection } from "next/server";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT a.id, a.name, a.south, a.west, a.north, a.east,
              COUNT(c.id) AS catch_count,
              MAX(c.caught_at) AS last_caught_at,
              MAX(c.length_cm) AS max_length_cm
       FROM areas a
       LEFT JOIN catches c ON c.area_id = a.id
       GROUP BY a.id
       ORDER BY a.id`,
    );
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "구역을 불러오지 못했습니다" },
      { status: 500 },
    );
  }
}
