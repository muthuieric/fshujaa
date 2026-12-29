import Catalogue from "@/components/courses/Catalogue";
import type { CatalogueSearch } from "@/lib/catalogue";

export default async function CoursesPage(props: { searchParams: Promise<CatalogueSearch> }) {
  return <Catalogue categoryId={null} search={await props.searchParams} />;
}
