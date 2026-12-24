import { getStaticApiJson } from "@/lib/apiCache";
import type { Video } from "@/types/video";
import { VideoGallery } from "./VideoGallery";

/** Dựng sẵn danh sách video vào trang chủ. Không lấy được lúc build thì trình duyệt tự gọi như trước. */
export async function VideoSection() {
  const json = (await getStaticApiJson("/api/videos", 300)) as { data?: Video[] } | null;
  return <VideoGallery initialVideos={Array.isArray(json?.data) ? json.data : null} />;
}
