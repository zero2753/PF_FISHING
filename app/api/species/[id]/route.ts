import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { RowDataPacket } from 'mysql2';
import { pool } from '@/lib/db';
import { isReadOnly } from '@/lib/config';

const mmdd = z
  .string()
  .regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, '날짜는 MM-DD 형식이어야 합니다');

// 수정 가능한 컬럼 목록 (화이트리스트). 여기 없는 키는 무시됩니다.
const patchSchema = z
  .object({
    name: z.string().trim().min(1, '어종명은 비울 수 없습니다').max(50),
    closed_start: mmdd.nullable(),
    closed_end: mmdd.nullable(),
    min_length_cm: z.number().min(0).max(999.9).nullable(),
    length_type: z.string().trim().max(20).nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, '수정할 값이 없습니다');

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
    if (isReadOnly()) {
    return NextResponse.json({ error: '현재 조회 전용 모드입니다' }, { status: 403 });
  }
  const { id } = await params;
  const speciesId = Number(id);
  if (!Number.isInteger(speciesId) || speciesId <= 0) {
    return NextResponse.json({ error: '잘못된 id입니다' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: '잘못된 요청 형식입니다' }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const entries = Object.entries(parsed.data).filter(([, v]) => v !== undefined);
  const setClause = entries.map(([col]) => `${col} = ?`).join(', ');
  const values = entries.map(([, v]) => v);

  try {
    await pool.query(`UPDATE species SET ${setClause} WHERE id = ?`, [...values, speciesId]);
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, closed_start, closed_end, min_length_cm, length_type FROM species WHERE id = ?',
      [speciesId]
    );
    if (rows.length === 0) {
      return NextResponse.json({ error: '존재하지 않는 어종입니다' }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: '이미 있는 어종명입니다' }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 });
  }
}