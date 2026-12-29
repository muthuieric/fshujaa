import Catalogue from "@/components/courses/Catalogue";
import { readSearch, type SearchParams } from "@/lib/listing";

export default async function CoursesPage(props: { searchParams: SearchParams }) {
  return <Catalogue categoryId={null} search={await readSearch(props.searchParams)} />;
}
