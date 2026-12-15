import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Ảnh xem trước khi chia sẻ link (og:image). WebP hiển thị đẹp trên web nhưng một số nơi
 * (LinkedIn, Mastodon, có thể cả Zalo/Facebook) không đọc WebP trong ô xem trước.
 * Nếu ảnh nằm trong /public và có sẵn bản .jpg cùng tên thì dùng bản .jpg đó.
 */
export function shareImage(image: string | null | undefined): string | null {
  if (!image) return null;
  if (!image.startsWith("/") || !/\.webp$/i.test(image)) return image;
  const jpg = image.replace(/\.webp$/i, ".jpg");
  const file = path.join(process.cwd(), "public", decodeURI(jpg));
  return existsSync(file) ? jpg : image;
}
