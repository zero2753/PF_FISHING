import path from "node:path";
import { mkdir } from "node:fs/promises";

const UPLOAD_ROOT =
  process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads");

export const PHOTO_DIR = path.join(UPLOAD_ROOT, "photos");
// 업로드 때 만드는 파일명 형식 (UUID.webp 또는 UUID_t.webp)
export const PHOTO_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(_t)?\.webp$/;

export async function ensurePhotoDir() {
  await mkdir(PHOTO_DIR, { recursive: true });
}
