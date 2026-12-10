import type { Metadata } from "next";
import { MissionPage } from "./MissionPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";

export const metadata: Metadata = {
  alternates: { canonical: "/mission" },
  title: "Sứ mệnh",
  description:
    "Sứ mệnh của Sunshine Center: khai tâm mở lối, giúp mỗi người tìm lại chính mình và lan toả ánh sáng bên trong.",
};

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Sứ mệnh", path: "/mission" }])} />
      <MissionPage />
    </>
  );
}
