import type { Metadata } from "next";
import { MissionPage } from "./MissionPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";

export const metadata: Metadata = {
  alternates: { canonical: "/mission" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/mission",
    images: [shareImageMeta("/images/programs/community/kinabalu-doan-dinh-card-2x1.jpg", "Đoàn Sunshine Center trên đỉnh núi Kinabalu")!],
  },
  title: "Sứ mệnh",
  description:
    "Sứ mệnh của Sunshine Center: khai tâm mở lối, giúp mỗi người tìm lại chính mình và lan tỏa ánh sáng bên trong.",
};

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Sứ mệnh", path: "/mission" }])} />
      <MissionPage />
    </>
  );
}
