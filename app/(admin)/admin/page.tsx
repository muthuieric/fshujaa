import Link from "next/link";
import Page from "@/components/layout/Page";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getRole } from "@/lib/roles";

const AdminPage = async () => {
  if ((await getRole()) !== "ADMIN") return notFound();

  const [messages, consents, courses, instructors, reports] = await Promise.all([
    db.contact.count({ where: { handledAt: null } }),
    db.accountSetup.count({ where: { isAdult: false, agreedAt: null, declinedAt: null } }),
    db.course.count({ where: { reviewStatus: "PENDING" } }),
    db.instructor.count({ where: { status: "PENDING" } }),
    db.report.count({ where: { resolvedAt: null } }),
  ]);
  const queues = [
    { label: "Courses to review", href: "/admin/courses", count: courses },
    { label: "People who want to teach", href: "/admin/instructors", count: instructors },
    { label: "Reported posts", href: "/admin/posts", count: reports },
    { label: "Messages", href: "/admin/messages", count: messages },
    { label: "Waiting for a parent", href: "/admin/consents", count: consents },
  ];

  return (
    <Page title="Waiting for you" description="Everything that needs a decision from an admin.">
      <div className="grid gap-4 sm:grid-cols-3">
        {queues.map(({ label, href, count }) => (
          <Link key={href} href={href} className="border rounded-md p-5 hover:bg-wall">
            <p className="text-3xl font-bold">{count}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </Link>
        ))}
      </div>
    </Page>
  );
};

export default AdminPage;
