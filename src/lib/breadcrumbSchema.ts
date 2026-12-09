import { siteUrl } from "@/lib/siteUrl";

/** Dữ liệu breadcrumb schema.org: Google có thể hiện "Trang chủ › Chương trình › …" trong kết quả tìm kiếm. */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Trang chủ", path: "/" }, ...items].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${base}${item.path}`,
    })),
  };
}
