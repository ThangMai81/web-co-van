import type { Metadata } from "next";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import CoursesPage from "./CoursesPage";
import { SiteFooter } from "@/components/home-page/SiteFooter";

export const metadata: Metadata = {
  alternates: { canonical: "/courses" },
  title: "Khóa học",
  description:
    "Các khóa học của Sunshine Center giúp bạn hiểu mình, chữa lành và phát triển, đồng hành cùng bạn từng bước một.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string; search?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <CoursesPage
        category={params.category}
        sort={params.sort}
        search={params.search}
      />
      <SiteFooter />
    </main>
  );
}
