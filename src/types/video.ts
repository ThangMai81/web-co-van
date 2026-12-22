import type { ProgramLocalVideo } from "@/lib/programVideos";

export interface Video {
  _id: string;
  title: string;
  place?: string;
  youtubeId: string;
  durationLabel?: string;
}

/** Thẻ trong lưới video trang chủ: video YouTube (từ back-end) hoặc file có sẵn trên web. */
export type GalleryVideo =
  | (Video & { file?: undefined })
  | (Omit<Video, "youtubeId"> & { youtubeId?: undefined; file: ProgramLocalVideo });
