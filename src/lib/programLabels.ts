import type { ProgramCategory, ProgramStatus } from "@/types/program";

export const CATEGORY_LABELS: Record<ProgramCategory, string> = {
  "trai-he": "Trại hè",
  "leo-nui": "Leo núi",
  workshop: "Workshop",
  "off-chua-lanh": "Off chữa lành",
};

export const STATUS_LABELS: Record<ProgramStatus, string> = {
  upcoming: "Sắp diễn ra",
  past: "Đã diễn ra",
};

export function formatVND(value: number) {
  return value.toLocaleString("vi-VN");
}

/**
 * Mã video YouTube (11 ký tự) từ các dạng link hay được dán: youtube.com/watch?v=… (kể cả khi v không đứng đầu,
 * vd. ?si=…&v=…), youtu.be/…?si=…, youtube.com/shorts/…, /live/…, /embed/…, m.youtube.com.
 * Trả null với link không phải video YouTube hoặc mã sai dạng (vd. "placeholder-…" trong dữ liệu mẫu) — để
 * trang không nhúng một trình phát báo "Video không khả dụng".
 */
export function youtubeVideoId(url: string): string | null {
  const raw = url.trim();
  let parsed: URL;
  try {
    // Link dán thiếu "https://" (vd. "youtu.be/…") vẫn nhận.
    parsed = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^(?:www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = parsed.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id =
      parsed.pathname === "/watch"
        ? parsed.searchParams.get("v")
        : (parsed.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1] ?? null);
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export function toYoutubeEmbedUrl(url: string): string | null {
  const id = youtubeVideoId(url);
  // youtube-nocookie (chế độ bảo mật nâng cao của YouTube): iframe tải sẵn (loading="lazy") khi khách cuộn tới
  // không gắn cookie theo dõi của YouTube trước khi khách bấm xem — site không có thông báo cookie.
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
