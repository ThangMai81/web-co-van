import type { MetadataRoute } from "next";
import { fetchApiJson, swrCached } from "@/lib/apiCache";
import { siteUrl } from "@/lib/siteUrl";
import { getCoaches } from "@/data/coaches";

// Tạo lại sitemap tối đa mỗi giờ một lần.
export const revalidate = 3600;

const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/programs", priority: 0.9 },
  { path: "/courses", priority: 0.9 },
  { path: "/coaching", priority: 0.9 },
  { path: "/mission", priority: 0.7 },
  { path: "/stories", priority: 0.7 },
];

type ListItem = { slug?: unknown; updatedAt?: unknown };

async function listSlugs(path: string): Promise<{ slug: string; updatedAt?: string }[]> {
  try {
    const payload = await swrCached(`sitemap:${path}`, () => fetchApiJson(path));
    const data = (payload as { data?: unknown })?.data;
    if (!Array.isArray(data)) return [];
    return (data as ListItem[])
      .filter((item): item is { slug: string; updatedAt?: unknown } => typeof item.slug === "string" && item.slug.length > 0)
      .map((item) => ({
        slug: item.slug,
        updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : undefined,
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
    ...STATIC_ROUTES.map(({ path, priority }) => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority })),
    ...programs.map(({ slug, updatedAt }) => ({
      url: `${base}/programs/${slug}`,
      ...(updatedAt ? { lastModified: updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Bỏ các hồ sơ minh hoạ (isDemo hoặc slug kết thúc bằng "-demo").
    ...coaches
      .filter((coach) => !coach.isDemo && !coach.slug.endsWith("-demo"))
      .map((coach) => ({
        url: `${base}/coaching/${coach.slug}`,
        ...(typeof coach.updatedAt === "string" ? { lastModified: coach.updatedAt } : {}),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ...courses.map(({ slug, updatedAt }) => ({
      url: `${base}/courses/${slug}`,
      ...(updatedAt ? { lastModified: updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
