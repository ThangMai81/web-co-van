import type { Metadata } from "next";
import { StoriesPage } from "./StoriesPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";

export const metadata: Metadata = {
  alternates: { canonical: "/stories" },
  title: "Câu chuyện chuyển hoá",
  description:
    "Những câu chuyện chuyển hoá từ cộng đồng Sunshine: hành trình chữa lành, tìm lại chính mình và kiến tạo cuộc đời.",
};

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Câu chuyện chuyển hoá", path: "/stories" }])} />
      <StoriesPage />
    </>
  );
}
