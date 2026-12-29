import Catalogue from "@/components/courses/Catalogue";
import { readSearch, type SearchParams } from "@/lib/listing";

export default async function CategoryPage(props: { params: Promise<{ categoryId: string }>; searchParams: SearchParams }) {
  const [{ categoryId }, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  // key: choosing another category starts with fresh filters
  return <Catalogue key={categoryId} categoryId={categoryId} search={search} />;
}
