import type { Metadata } from "next";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { JourneyVideos } from "@/components/gallery/JourneyVideos";
import { PhotoAlbums } from "@/components/gallery/PhotoAlbums";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { SharePageButton } from "@/components/ui/SharePageButton";
import { PHOTO_ALBUMS } from "@/lib/photoAlbums";
import { shareImageMeta } from "@/lib/shareImage";

const COVER = PHOTO_ALBUMS[0].photos[0];

export const metadata: Metadata = {
  alternates: { canonical: "/gallery" },
  title: "Thư viện ảnh",
  description:
    "Ảnh thật từ các hành trình của Sunshine Center: Fansipan tháng 12 và tháng 8/2026, Kinabalu tháng 7/2026, Off chữa lành và trại hè.",
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/gallery",
    images: [shareImageMeta(COVER.src, COVER.alt)!],
  },
};

export default function Page() {
  const total = PHOTO_ALBUMS.reduce((sum, album) => sum + album.photos.length, 0);

  return (
    <div className="min-h-screen bg-cream">
      <JsonLd data={breadcrumbSchema([{ name: "Thư viện ảnh", path: "/gallery" }])} />
      <SiteHeader />
      <main>
        <header className="relative overflow-clip bg-blue pb-12 pt-[88px] sm:pb-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-yellow/20 blur-3xl" />
          <div className="relative mx-auto max-w-[var(--page-w)] px-6">
            <Breadcrumb variant="light" items={[{ label: "Trang chủ", href: "/" }, { label: "Thư viện ảnh" }]} />
            <h1 className="max-w-[20ch] font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              Những ngày mình đã đi cùng nhau
            </h1>
            <p className="mt-4 max-w-[60ch] leading-7 text-white/80">
              {total} khoảnh khắc thật từ các hành trình của Sunshine Center. Bấm vào ảnh để xem lớn.
            </p>
            <nav aria-label="Chọn album" className="mt-7">
              <ul className="flex flex-wrap gap-2">
                {PHOTO_ALBUMS.map((album) => (
                  <li key={album.id}>
                    <a
                      href={`#${album.id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-semibold text-white transition-colors hover:border-yellow hover:bg-yellow hover:text-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
                    >
                      {album.navLabel ?? album.title}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#video"
                    className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-semibold text-white transition-colors hover:border-yellow hover:bg-yellow hover:text-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
                  >
                    Video
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </header>
        <div className="mx-auto max-w-[var(--page-w)] px-6 pb-8">
          <PhotoAlbums albums={PHOTO_ALBUMS} />
          <JourneyVideos />
          <SharePageButton title="Thư viện ảnh Sunshine Center" label="Gửi thư viện ảnh cho bạn bè" />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
