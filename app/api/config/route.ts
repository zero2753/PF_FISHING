import { NextResponse, connection } from 'next/server';
import { isReadOnly } from '@/lib/config';

export async function GET() {
  await connection(); // 항상 요청 시점에 실행되도록 지정
  return NextResponse.json({ readOnly: isReadOnly() });
}