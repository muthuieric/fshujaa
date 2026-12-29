import Link from "next/link";
import { redirect } from "next/navigation";
import GroupForm from "@/components/groups/GroupForm";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";

const filters: ListFilter[] = [{ name: "sort", label: "Sort by", options: [["newest", "Newest"], ["name", "Name"]] }];

const GroupsPage = async (props: { searchParams: SearchParams }) => {
  const leaderId = await getInstructorId();
  if (!leaderId) return redirect("/teach");
  const search = await readSearch(props.searchParams);
  const where = { leaderId, ...(search.q ? { name: contains(search.q) } : {}) };
  const list = paginate(await db.group.count({ where }), search.page);
  const [groups, courses] = await Promise.all([
    db.group.findMany({
      where,
      orderBy: [pick(search.sort, ["newest", "name"]) === "name" ? { name: "asc" } : { createdAt: "desc" }, { id: "asc" }],
      skip: list.skip,
      take: list.take,
      include: { _count: { select: { members: true } } } }),
    db.course.findMany({ where: { isPublished: true }, orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="px-6 md:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Groups</h1>
        <p className="mt-1 text-muted-foreground">Follow a class or a centre in one place. Students join with a code.</p>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search groups" />
      {groups.map((group) => (
        <Link key={group.id} href={`/instructor/groups/${group.id}`} className="flex justify-between gap-3 border rounded-lg p-4 max-w-2xl hover:bg-[#FFF8EB]">
          <span className="font-semibold">{group.name}</span>
          <span className="text-sm text-muted-foreground">Members: {group._count.members}</span>
        </Link>
      ))}
      <Pagination {...list} search={search} />
      <GroupForm courses={courses} />
    </div>
  );
};

export default GroupsPage;
