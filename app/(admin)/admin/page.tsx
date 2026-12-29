import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getRole } from "@/lib/roles";

const AdminPage = async () => {
  const role = await getRole();
  if (!role) return notFound();

  const [courses, instructors, reports] = await Promise.all([
    can(role, "approvals:manage") ? db.course.count({ where: { reviewStatus: "PENDING" } }) : null,
    can(role, "approvals:manage") ? db.instructor.count({ where: { status: "PENDING" } }) : null,
    can(role, "posts:moderate") ? db.report.count({ where: { resolvedAt: null } }) : null,
  ]);
  const queues = [
    { label: "Courses to review", href: "/admin/courses", count: courses },
    { label: "People who want to teach", href: "/admin/instructors", count: instructors },
    { label: "Reported posts", href: "/admin/posts", count: reports },
  ].filter((queue) => queue.count !== null);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Waiting for you</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {queues.map(({ label, href, count }) => (
          <Link key={href} href={href} className="border rounded-lg p-5 hover:bg-[#FFF8EB]">
            <p className="text-3xl font-bold">{count}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
