import Link from "next/link";
import { redirect } from "next/navigation";
import GroupForm from "@/components/groups/GroupForm";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";

const GroupsPage = async () => {
  const leaderId = await getInstructorId();
  if (!leaderId) return redirect("/teach");
  const [groups, courses] = await Promise.all([
    db.group.findMany({ where: { leaderId }, orderBy: { createdAt: "desc" }, include: { _count: { select: { members: true } } } }),
    db.course.findMany({ where: { isPublished: true }, orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="px-6 md:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Groups</h1>
        <p className="mt-1 text-muted-foreground">Follow a class or a centre in one place. Students join with a code.</p>
      </div>
      {groups.map((group) => (
        <Link key={group.id} href={`/instructor/groups/${group.id}`} className="flex justify-between gap-3 border rounded-lg p-4 max-w-2xl hover:bg-[#FFF8EB]">
          <span className="font-semibold">{group.name}</span>
          <span className="text-sm text-muted-foreground">Members: {group._count.members}</span>
        </Link>
      ))}
      <GroupForm courses={courses} />
    </div>
  );
};

export default GroupsPage;
