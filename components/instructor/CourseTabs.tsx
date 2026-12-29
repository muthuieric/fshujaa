import NavLink from "@/components/layout/NavLink";

const tabs = [
  ["Basic Information", "basic"],
  ["Curriculum", "sections"],
  ["Quizzes", "quizzes"],
  ["Assignments", "assignments"],
  ["Announcements", "announcements"],
  ["Live classes", "live"],
  ["Students", "students"],
] as const;

/** Scrolls sideways on phones. */
const CourseTabs = ({ courseId }: { courseId: string }) => (
  <nav aria-label="Course" className="flex gap-1 overflow-x-auto border-b">
    {tabs.map(([label, path]) => (
      <NavLink
        key={path}
        href={`/instructor/courses/${courseId}/${path}`}
        className="flex h-11 shrink-0 items-center border-b-[3px] border-transparent px-3 text-sm font-medium hover:bg-wall"
        activeClassName="border-shujaa font-bold"
      >
        {label}
      </NavLink>
    ))}
  </nav>
);

export default CourseTabs;
