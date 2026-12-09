import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema } from "@/lib/organizationSchema";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <main className="min-h-screen items-center justify-center">
      <JsonLd data={organizationSchema()} />
      <HomePage />
    </main>
  );
}
