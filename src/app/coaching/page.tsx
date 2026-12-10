import type { Metadata } from "next";
import { CoachingPage } from "./CoachingPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";

export const metadata: Metadata = {
  alternates: { canonical: "/coaching" },
  title: "Dịch vụ coaching 1:1",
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
