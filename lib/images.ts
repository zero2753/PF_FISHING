import sharp from 'sharp';

const ALLOWED = new Set(['jpeg', 'png', 'webp']);

export async function processImage(input: Buffer) {
  const meta = await sharp(input).metadata(); // 이미지가 아니면 여기서 에러
  if (!meta.format || !ALLOWED.has(meta.format)) {
    throw new Error('UNSUPPORTED_FORMAT');
  }

  const base = sharp(input).rotate(); // EXIF 방향 반영 (이후 메타데이터는 출력에서 제거됨)

  const photo = await base
    .clone()
    .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const thumb = await base
    .clone()
    .resize({ width: 400, height: 400, fit: 'cover' })
    .webp({ quality: 75 })
    .toBuffer();

  return { photo, thumb };
}