import { NextResponse, connection } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  await connection();
  const [rows] = await pool.query(
    'SELECT id, name, closed_start, closed_end, min_length_cm, length_type FROM species ORDER BY name'
  );
  return NextResponse.json(rows);
}