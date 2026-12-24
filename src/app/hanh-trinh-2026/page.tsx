import type { Metadata } from "next";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { YearJourney } from "@/components/year-journey/YearJourney";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";
import { JOURNEY_PATH } from "@/lib/yearJourney";

export const metadata: Metadata = {
  alternates: { canonical: JOURNEY_PATH },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: JOURNEY_PATH,
    images: [shareImageMeta("/images/programs/community/fansipan-t12-dinh-ca-doan-gallery-4x3.jpg", "Cả đoàn Sunshine Center áo vàng trên đỉnh Fansipan tháng 12/2026")!],
  },
  title: "Hành trình 2026",
  description: "Nhìn lại năm 2026 cùng Sunshine Center: các chuyến Kinabalu, Fansipan, Off chữa lành, bản đồ hành trình và lời hẹn cho năm 2027.",
};

export default function Page() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <JsonLd data={breadcrumbSchema([{ name: "Hành trình 2026", path: JOURNEY_PATH }])} />
      <SiteHeader />
      <main>
        <YearJourney />
      </main>
      <SiteFooter />
    </div>
  );
}
