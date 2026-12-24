/** Video minh họa có sẵn trong /public/videos cho từng chương trình (theo slug). */
export type ProgramLocalVideo = {
  src: string;
  poster: string;
  title: string;
  /** Phụ đề rời (WebVTT): trình duyệt tự đẩy lên trên thanh điều khiển nên không bị che như chữ in sẵn vào hình. */
  captions?: string;
  /** Ngày video lên website (lần đầu commit file) và độ dài, cho schema.org VideoObject. */
  uploadDate: string;
  duration: string;
};

export const PROGRAM_VIDEOS: Record<string, ProgramLocalVideo> = {
  "chinh-phuc-fansipan-noc-nha-dong-duong": {
    // ?v=: đổi số khi thay file để trình duyệt không dùng bản cũ đã lưu (cache 7 ngày)
    src: "/videos/chuong-trinh-fansipan.mp4?v=3",
    poster: "/images/programs/video-fansipan-poster.jpg?v=3",
    title: "Video giới thiệu hành trình Chinh Phục Fansipan",
    uploadDate: "2026-11-27",
    duration: "PT56S",
  },
  "chinh-phuc-fansipan-thang-12-2026": {
    // Dựng từ "Video Fan 12.2026.mov" (Drive Sunshine): cảnh thật, tiếng người thật trong chuyến đi, nhạc nền tự soạn
    src: "/videos/chuong-trinh-fansipan-thang-12.mp4?v=2",
    captions: "/videos/chuong-trinh-fansipan-thang-12.vtt?v=2",
    poster: "/images/programs/video-fansipan-t12-poster.jpg",
    title: "Video hành trình Chinh Phục Fansipan tháng 12/2026",
    uploadDate: "2026-12-22",
    duration: "PT65S",
  },
  "kinabalu-gap-go-chinh-minh": {
    src: "/videos/chuong-trinh-kinabalu.mp4?v=3",
    poster: "/images/programs/video-kinabalu-poster.jpg?v=3",
    title: "Video giới thiệu hành trình Kinabalu - Gặp Gỡ Chính Mình",
    uploadDate: "2026-11-27",
    duration: "PT47S",
  },
  "trai-he-khai-tam-2027": {
    src: "/videos/chuong-trinh-trai-he-khai-tam.mp4",
    poster: "/images/programs/video-trai-he-poster.jpg",
    title: "Video giới thiệu Trại Hè Khai Tâm",
    uploadDate: "2026-11-27",
    duration: "PT28S",
  },
  "workshop-khai-phong-noi-tam": {
    src: "/videos/chuong-trinh-workshop-khai-phong.mp4",
    poster: "/images/programs/video-workshop-poster.jpg",
    title: "Video giới thiệu Workshop Khai Phóng Nội Tâm",
    uploadDate: "2026-11-27",
    duration: "PT29S",
  },
  "off-chua-lanh-thang-6": {
    src: "/videos/chuong-trinh-off-chua-lanh.mp4?v=3",
    poster: "/images/programs/video-off-chua-lanh-poster.jpg?v=5",
    title: "Video giới thiệu buổi Off Chữa Lành",
    uploadDate: "2026-11-27",
    duration: "PT64S",
  },
};

/** Link video thật (bỏ qua link tạm kiểu "placeholder-..." trong dữ liệu mẫu). */
export function realVideoUrl(url?: string): string | undefined {
  const value = url?.trim();
  if (!value || /placeholder/i.test(value)) return undefined;
  return value;
}

/** schema.org VideoObject cho một video có sẵn trên web. */
export function localVideoSchema(video: ProgramLocalVideo, description: string, base: string) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: description.trim() || video.title,
    thumbnailUrl: base + video.poster,
    contentUrl: base + video.src,
    uploadDate: video.uploadDate,
    duration: video.duration,
  };
}

/** VideoObject cho video đang hiện trên trang chương trình (không áp dụng khi dùng link video ngoài). */
export function programVideoSchema(slug: string, videoUrl: string | undefined, description: string, base: string) {
  if (realVideoUrl(videoUrl)) return null;
  const video = PROGRAM_VIDEOS[slug];
  return video ? localVideoSchema(video, description, base) : null;
}
