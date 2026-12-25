import type { ProgramLocalVideo } from "@/lib/programVideos";

/** Phim chuyến Fansipan tháng 12/2026 (Drive Sunshine), chỉ tải khi người xem bấm phát. */

/** Đoạn liền mạch 11:36–13:39 của phim "SUNSHINE CENTER": giữ nguyên hình, nhạc và lời trong phim. */
export const SUMMIT_FILM: ProgramLocalVideo = {
  src: "/videos/fansipan-thang-12-cham-dinh.mp4?v=2",
  captions: "/videos/fansipan-thang-12-cham-dinh.vtt",
  poster: "/images/programs/video-fansipan-t12-cham-dinh-poster.jpg",
  title: "Khoảnh khắc chạm đỉnh Fansipan, tháng 12/2026",
  uploadDate: "2026-12-24",
  duration: "PT123S",
};

/** Trọn phim "Highlight Sunshine 12.12"; đã làm mờ chữ viết tay và tên, năm sinh trên giấy chứng nhận. */
export const CELEBRATION_FILM: ProgramLocalVideo = {
  src: "/videos/fansipan-thang-12-ngay-chuc-mung.mp4?v=2",
  poster: "/images/programs/video-fansipan-t12-ngay-chuc-mung-poster.jpg",
  title: "Ngày chúc mừng sau chuyến Fansipan tháng 12/2026",
  uploadDate: "2026-12-24",
  duration: "PT310S",
};
