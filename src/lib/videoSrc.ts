/**
 * Đường dẫn video của web. Video nặng (~62 MB) không còn được Vercel lưu kèm mỗi lần deploy:
 * khi có NEXT_PUBLIC_VIDEO_BASE_URL (ví dụ thư mục video trên Cloudinary), video được tải từ đó;
 * khi không có (máy dev, Render), dùng file sẵn trong /public/videos như trước.
 * Ví dụ: videoSrc("/videos/a.mp4") -> "<NEXT_PUBLIC_VIDEO_BASE_URL>/a.mp4".
 */
export function videoSrc(path: string): string {
  const base = (process.env.NEXT_PUBLIC_VIDEO_BASE_URL || "").trim().replace(/\/+$/, "");
  if (!base) return path;
  return base + path.replace(/^\/videos(?=\/)/, "");
}
