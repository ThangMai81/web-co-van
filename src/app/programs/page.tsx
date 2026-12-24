import { programsMetadata, ProgramsCatalog } from "@/components/CatalogPages";

export const revalidate = 300;
export const metadata = programsMetadata;

export default function Page() {
  return <ProgramsCatalog />;
}
