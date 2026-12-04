import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PHOTO_DIR } from '@/lib/storage';

// 업로드 때 만든 이름 형식(UUID.webp 또는 UUID_t.webp)만 허용
const NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(_t)?\.webp$/;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

  if (!NAME_PATTERN.test(name)) {
    return NextResponse.json({ error: '잘못된 요청입니다' }, { status: 400 });
  }

  try {
    const data = await readFile(path.join(PHOTO_DIR, name));
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: '파일을 찾을 수 없습니다' }, { status: 404 });
  }
}