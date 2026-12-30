import { notFound } from "next/navigation";
import Page from "@/components/layout/Page";
import PathEditor from "@/components/paths/PathEditor";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/roles";

const AdminPathPage = async (props: { params: Promise<{ pathId: string }> }) => {
  await requirePage("paths:manage");
  const { pathId } = await props.params;
  const isNew = pathId === "new";

  const [path, courses] = await Promise.all([
    isNew ? null : db.learningPath.findUnique({ where: { id: pathId }, include: { courses: { orderBy: { position: "asc" } } } }),
    db.course.findMany({ where: { isPublished: true }, orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  if (!isNew && !path) return notFound();

  return (
    <Page title={isNew ? "New learning path" : "Edit learning path"} back={{ href: "/admin/paths", label: "Learning paths" }} narrow>
      <PathEditor
        pathId={path?.id}
        courses={courses}
        initial={path ? { title: path.title, description: path.description, isPublished: path.isPublished, courseIds: path.courses.map((item) => item.courseId) } : undefined}
      />
    </Page>
  );
};

export default AdminPathPage;
