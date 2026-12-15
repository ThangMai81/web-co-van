import { existsSync } from "node:fs";
import path from "node:path";
import { readImageSize } from "@/lib/imageSize";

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

/**
 * Mục og:image đầy đủ cho metadata: ảnh chia sẻ (như shareImage) + alt + kích thước thật nếu ảnh
 * nằm trong /public. Facebook dựng ô xem trước ngay ở lần chia sẻ đầu khi có og:image:width/height;
 * og:image:alt (Next tự chép sang twitter:image:alt) mô tả ảnh cho người dùng trình đọc màn hình.
 */
export function shareImageMeta(
  image: string | null | undefined,
  alt: string,
): { url: string; alt: string; width?: number; height?: number } | null {
  const url = shareImage(image);
  if (!url) return null;
  let size = null;
  if (url.startsWith("/")) {
    try {
      size = readImageSize(path.join(process.cwd(), "public", decodeURI(url.split("?")[0])));
    } catch {
      size = null; // đường dẫn mã hóa hỏng: vẫn chia sẻ ảnh, chỉ thiếu kích thước
    }
  }
  return { url, alt, ...(size ?? {}) };
}
