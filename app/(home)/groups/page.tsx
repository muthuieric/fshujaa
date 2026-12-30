import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RemoveMember } from "@/components/groups/GroupActions";
import JoinGroup from "@/components/groups/JoinGroup";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";
import { getUserNames } from "@/lib/users";

const MyGroupsPage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const t = await getT();
  const memberships = await asUser(userId, (tx) => tx.groupMember.findMany({
    where: { studentId: userId },
    orderBy: { joinedAt: "desc" },
    select: { group: { select: { id: true, name: true, leaderId: true, courses: { where: { course: { isPublished: true } }, select: { course: { select: { id: true, title: true } } } } } } },
  }));
  const names = await getUserNames(memberships.map(({ group }) => group.leaderId));

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      <h1 className="text-3xl font-extrabold">{t("My groups")}</h1>
      {memberships.map(({ group }) => (
        <section key={group.id} className="border rounded-lg p-5 space-y-3">
          <div className="flex justify-between gap-3">
            <h2 className="text-lg font-semibold">{group.name}</h2>
            <RemoveMember groupId={group.id} studentId={userId} label="Leave" question="Leave this group? Its leader will stop seeing your progress." />
          </div>
          <p className="text-sm text-muted-foreground">{t("{leader} can see your progress in these courses:", { leader: names.get(group.leaderId) || t("Unknown") })}</p>
          <ul className="space-y-1">
            {group.courses.map(({ course }) => <li key={course.id}><Link href={`/courses/${course.id}/overview`} className="underline">{course.title}</Link></li>)}
          </ul>
        </section>
      ))}
      <JoinGroup />
    </div>
  );
};

export default MyGroupsPage;
