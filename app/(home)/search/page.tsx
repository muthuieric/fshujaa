import Catalogue from "@/components/courses/Catalogue";
import { readSearch, type SearchParams } from "@/lib/listing";

export default async function SearchPage(props: { searchParams: SearchParams }) {
  const search = await readSearch(props.searchParams);
  // key: a new search from the menu starts with fresh filters
  return <Catalogue key={search.query} categoryId={null} search={search} />;
}
