import type { Metadata } from "next";
import { CoachingPage } from "./CoachingPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";

export const metadata: Metadata = {
  alternates: { canonical: "/coaching" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/coaching",
    images: [shareImageMeta("/images/coaching/hero-co-yen-ke-sach-4x3.jpg", "Coach Yến Lê ngồi bên kệ sách, tay cầm một cuốn sách")!],
  },
  title: "Coaching 1:1 tại Đà Nẵng và trực tuyến",
  description:
    "Coaching 1:1 cùng Sunshine Center: lắng nghe, làm rõ điều đang vướng và chọn một bước đi vừa sức cho hành trình của riêng bạn.",
};

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Coaching 1:1", path: "/coaching" }])} />
      <CoachingPage />
    </>
  );
}
