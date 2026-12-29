import { notFound } from "next/navigation";
import PathEditor from "@/components/paths/PathEditor";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

const AdminPathPage = async (props: { params: Promise<{ pathId: string }> }) => {
  if (!(await isAdmin())) return notFound();
  const { pathId } = await props.params;
  const isNew = pathId === "new";

  const [path, courses] = await Promise.all([
    isNew ? null : db.learningPath.findUnique({ where: { id: pathId }, include: { courses: { orderBy: { position: "asc" } } } }),
    db.course.findMany({ where: { isPublished: true }, orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  if (!isNew && !path) return notFound();

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{isNew ? "New learning path" : "Edit learning path"}</h1>
      <PathEditor
        pathId={path?.id}
        courses={courses}
        initial={path ? { title: path.title, description: path.description, isPublished: path.isPublished, courseIds: path.courses.map((item) => item.courseId) } : undefined}
      />
    </div>
  );
};

export default AdminPathPage;
