import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

const AdminPathsPage = async () => {
  if (!(await isAdmin())) return notFound();
  const paths = await db.learningPath.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { courses: true } } } });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center gap-3">
        <h1 className="text-2xl font-bold">Learning paths</h1>
        <Link href="/admin/paths/new"><Button>New path</Button></Link>
      </div>
      {paths.length === 0 && <p className="text-muted-foreground">No paths yet. A path puts courses in order, so students know what to learn next.</p>}
      {paths.map((path) => (
        <Link key={path.id} href={`/admin/paths/${path.id}`} className="flex justify-between items-center gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]">
          <span className="font-semibold">{path.title}</span>
          <span className="flex items-center gap-3 text-sm text-muted-foreground">
            Courses: {path._count.courses} <Badge variant="outline">{path.isPublished ? "Published" : "Draft"}</Badge>
          </span>
        </Link>
      ))}
    </div>
  );
};

export default AdminPathsPage;
