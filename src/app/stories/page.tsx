import type { Metadata } from "next";
import { StoriesPage } from "./StoriesPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";

export const metadata: Metadata = {
  alternates: { canonical: "/stories" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/stories",
    images: [shareImageMeta("/images/programs/community/fansipan-t12-lan-rung-ca-doan-2x1.jpg", "Cả đoàn Sunshine Center đeo vòng hoa hướng dương chụp ảnh chung sau chuyến Fansipan")!],
  },
  title: "Câu chuyện chuyển hóa",
  description:
    "Những câu chuyện chuyển hóa từ cộng đồng Sunshine: hành trình chữa lành, tìm lại chính mình và kiến tạo cuộc đời.",
};

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Câu chuyện chuyển hóa", path: "/stories" }])} />
      <StoriesPage />
    </>
  );
}
