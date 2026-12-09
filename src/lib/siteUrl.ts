/** Địa chỉ gốc của web (không có dấu / ở cuối), dùng cho sitemap, robots và ảnh chia sẻ. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://web-co-van.onrender.com").replace(/\/+$/, "");
}
