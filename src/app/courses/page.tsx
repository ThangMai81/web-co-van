import { coursesMetadata, CoursesCatalog } from "@/components/CatalogPages";

export const revalidate = 300;
export const metadata = coursesMetadata;

export default function Page() {
  return <CoursesCatalog />;
}
