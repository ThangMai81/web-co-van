import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema } from "@/lib/organizationSchema";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <div className="min-h-screen">
      <JsonLd data={organizationSchema()} />
      <HomePage />
    </div>
  );
}
