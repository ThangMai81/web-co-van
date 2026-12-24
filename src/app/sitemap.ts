import type { MetadataRoute } from "next";
import { fetchApiJson, swrCached } from "@/lib/apiCache";
import { siteUrl } from "@/lib/siteUrl";
import { getCoaches } from "@/data/coaches";
import { getProgramCoverImage } from "@/lib/programImageOverrides";
import { getCourseDisplayImage } from "@/components/courses/courseThumbnails";
import { PHOTO_ALBUMS } from "@/lib/photoAlbums";
import { PROGRAM_VIDEOS, realVideoUrl } from "@/lib/programVideos";

// Tạo lại sitemap tối đa mỗi giờ một lần.
export const revalidate = 3600;

const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/programs", priority: 0.9 },
  { path: "/courses", priority: 0.9 },
  { path: "/coaching", priority: 0.9 },
  { path: "/mission", priority: 0.7 },
  { path: "/stories", priority: 0.7 },
  { path: "/gallery", priority: 0.6 },
  { path: "/hanh-trinh-2026", priority: 0.6 },
];

type ListItem = { slug?: unknown; updatedAt?: unknown; [key: string]: unknown };
type ListEntry = { slug: string; updatedAt?: string; item: ListItem };

// Ảnh sitemap (Google Images): cùng ảnh đầu trang/og:image; đường dẫn trong /public đổi thành URL đầy đủ, mã hóa
// ký tự có dấu (vd. "Yến.jpg").
function sitemapImages(base: string, image: string | null | undefined): { images?: string[] } {
  const src = image?.trim();
  if (!src) return {};
  if (src.startsWith("/")) return { images: [`${base}${encodeURI(decodeURI(src))}`] };
  return /^https:\/\//.test(src) ? { images: [src] } : {};
}

const str = (value: unknown) => (typeof value === "string" ? value : undefined);

// Next ghép thẳng chuỗi vào XML (không tự thoát ký tự) nên phải thoát &, <, > trước.
const xml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Video sitemap: chỉ video có sẵn đang hiện trên trang chương trình (giống VideoObject trên trang).
function sitemapVideos(base: string, slug: string, item: ListItem) {
  const video = PROGRAM_VIDEOS[slug];
  if (!video || realVideoUrl(str(item.videoUrl))) return {};
  const seconds = Number(/^PT(\d+)S$/.exec(video.duration)?.[1]);
  return {
    videos: [
      {
        title: xml(video.title),
        thumbnail_loc: xml(base + video.poster),
        description: xml((str(item.description)?.trim() || video.title).slice(0, 2048)),
        content_loc: xml(base + video.src),
        ...(seconds ? { duration: seconds } : {}),
        publication_date: video.uploadDate,
      },
    ],
  };
}

async function listSlugs(path: string): Promise<ListEntry[]> {
  try {
    const payload = await swrCached(`sitemap:${path}`, () => fetchApiJson(path));
    const data = (payload as { data?: unknown })?.data;
    if (!Array.isArray(data)) return [];
    return (data as ListItem[])
      .filter((item): item is ListItem & { slug: string } => typeof item.slug === "string" && item.slug.length > 0)
      .map((item) => ({
        slug: item.slug,
        updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : undefined,
        item,
      }));
  } catch {
    // Back-end đang ngủ: vẫn trả sitemap với các trang cố định.
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [programs, courses, coaches] = await Promise.all([
    listSlugs("/api/programs"),
    listSlugs("/api/courses"),
    getCoaches().catch(() => []),
  ]);
  return [
    ...STATIC_ROUTES.map(({ path, priority }) => ({
      url: `${base}${path}`,
      changeFrequency: "weekly" as const,
      priority,
      // Mọi ảnh thật của trang Thư viện ảnh, để Google Images tìm thấy.
      ...(path === "/gallery"
        ? { images: PHOTO_ALBUMS.flatMap((album) => album.photos.flatMap((photo) => sitemapImages(base, photo.src).images ?? [])) }
        : {}),
    })),
    ...programs.map(({ slug, updatedAt, item }) => ({
      url: `${base}/programs/${slug}`,
      ...(updatedAt ? { lastModified: updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...sitemapImages(
        base,
        getProgramCoverImage({
          slug,
          category: str(item.category) as Parameters<typeof getProgramCoverImage>[0]["category"],
          coverImage: str(item.coverImage),
          gallery: [],
        }),
      ),
      ...sitemapVideos(base, slug, item),
    })),
    // Bỏ các hồ sơ minh họa (isDemo hoặc slug kết thúc bằng "-demo").
    ...coaches
      .filter((coach) => !coach.isDemo && !coach.slug.endsWith("-demo"))
      .map((coach) => ({
        url: `${base}/coaching/${coach.slug}`,
        ...(typeof coach.updatedAt === "string" ? { lastModified: coach.updatedAt } : {}),
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...sitemapImages(base, coach.image),
      })),
    ...courses.map(({ slug, updatedAt, item }) => ({
      url: `${base}/courses/${slug}`,
      ...(updatedAt ? { lastModified: updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...sitemapImages(
        base,
        getCourseDisplayImage({ slug, title: str(item.title) ?? "", thumbnail: str(item.thumbnail) }),
      ),
    })),
  ];
}
