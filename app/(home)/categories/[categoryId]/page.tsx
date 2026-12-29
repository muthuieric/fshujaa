import Catalogue from "@/components/courses/Catalogue";
import type { CatalogueSearch } from "@/lib/catalogue";

export default async function CategoryPage(props: { params: Promise<{ categoryId: string }>; searchParams: Promise<CatalogueSearch> }) {
  const [{ categoryId }, search] = await Promise.all([props.params, props.searchParams]);
  // key: choosing another category starts with fresh filters
  return <Catalogue key={categoryId} categoryId={categoryId} search={search} />;
}
