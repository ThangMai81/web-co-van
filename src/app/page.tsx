import type { Metadata } from "next";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema, websiteSchema } from "@/lib/organizationSchema";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  // og:url khớp canonical (trang tự khai openGraph thì phải trải lại phần chung — xem lib/openGraphBase).
  openGraph: { ...OPEN_GRAPH_BASE, url: "/" },
};

export default function Page() {
  return (
    <div className="min-h-screen">
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
      <HomePage />
    </div>
  );
}
