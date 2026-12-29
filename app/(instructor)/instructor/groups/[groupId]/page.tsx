import { redirect } from "next/navigation";
import { GroupActions, RemoveMember } from "@/components/groups/GroupActions";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const GroupPage = async (props: { params: Promise<{ groupId: string }> }) => {
  const [{ groupId }, leaderId] = await Promise.all([props.params, getInstructorId()]);
  if (!leaderId) return redirect("/teach");
  const group = await db.group.findUnique({
    where: { id: groupId, leaderId },
    include: {
      members: { orderBy: { joinedAt: "asc" } },
      courses: { select: { course: { select: { id: true, title: true, sections: { where: { isPublished: true }, select: { id: true } } } } } },
    },
  });
  if (!group) return redirect("/instructor/groups");

  const courses = group.courses.map((item) => item.course);
  const studentIds = group.members.map((member) => member.studentId);
  const [names, progress, certificates] = await Promise.all([
    getUserNames(studentIds),
    db.progress.findMany({
      where: { studentId: { in: studentIds }, isCompleted: true, sectionId: { in: courses.flatMap((course) => course.sections.map((section) => section.id)) } },
      select: { studentId: true, section: { select: { courseId: true } } },
    }),
    db.certificate.findMany({ where: { studentId: { in: studentIds }, courseId: { in: courses.map((course) => course.id) } }, select: { studentId: true, courseId: true } }),
  ]);
  const key = (studentId: string, courseId: string | null) => `${studentId} ${courseId}`;
  const done = new Map<string, number>();
  for (const row of progress) {
    const id = key(row.studentId, row.section.courseId);
    done.set(id, (done.get(id) || 0) + 1);
  }
  const earned = new Set(certificates.map((row) => key(row.studentId, row.courseId)));

  return (
    <div className="px-6 md:px-10 py-6 space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          <p className="mt-2">Join code: <span className="font-mono text-xl font-bold tracking-widest">{group.joinCode.slice(0, 4)}-{group.joinCode.slice(4)}</span></p>
          <p className="text-sm text-muted-foreground">Students sign in, open Learning, then My groups, and enter this code.</p>
        </div>
        <GroupActions groupId={group.id} />
      </div>
      {group.members.length === 0 ? (
        <p className="text-muted-foreground">Nobody has joined yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4">Student</th>
                {courses.map((course) => <th key={course.id} className="py-2 pr-4">{course.title}</th>)}
                <th className="py-2"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {group.members.map(({ studentId }) => (
                <tr key={studentId} className="border-b">
                  <td className="py-2 pr-4 font-medium">{names.get(studentId) || "Unknown"}</td>
                  {courses.map((course) => (
                    <td key={course.id} className="py-2 pr-4 tabular-nums">
                      {earned.has(key(studentId, course.id)) ? "Certificate earned" : `${done.get(key(studentId, course.id)) || 0} of ${course.sections.length} lessons`}
                    </td>
                  ))}
                  <td className="py-2 text-right"><RemoveMember groupId={group.id} studentId={studentId} label="Remove" question="Remove this student from the group?" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default GroupPage;
