import type { Metadata } from "next";
import { StoriesPage } from "./StoriesPage";

export const metadata: Metadata = {
  alternates: { canonical: "/stories" },
  title: "Câu chuyện chuyển hoá",
  description:
    "Những câu chuyện chuyển hoá từ cộng đồng Sunshine: hành trình chữa lành, tìm lại chính mình và kiến tạo cuộc đời.",
};

export default function Page() {
  return <StoriesPage />;
}
