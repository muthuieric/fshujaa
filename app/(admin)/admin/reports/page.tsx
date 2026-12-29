import PrintButton from "@/components/certificates/PrintButton";
import { Button } from "@/components/ui/button";
import { pick } from "@/lib/listing";
import { getImpactReport, parseRange } from "@/lib/report";
import { requirePage } from "@/lib/roles";

const longDate = (day: string) => new Date(`${day}T12:00:00+03:00`).toLocaleDateString("en-KE", { dateStyle: "long", timeZone: "Africa/Nairobi" });

const ReportPage = async (props: { searchParams: Promise<{ from?: string; to?: string; sort?: string }> }) => {
  await requirePage("reports:view");
  const { from, to, sort: sortParam } = await props.searchParams;
  const range = parseRange(from, to);
  const { totals, rows } = await getImpactReport(range);
  const sort = pick(sortParam, ["title", "enrollments", "completionRate", "certificates"]);
  if (sort !== "title") rows.sort((a, b) => b[sort] - a[sort]);

  const cards: [string, string | number][] = [
    ["New learners", totals.newLearners],
    ["Active learners", totals.activeLearners],
    ["Course enrolments", totals.enrollments],
    ["Lessons completed", totals.lessonsCompleted],
    ["Quizzes passed", totals.quizzesPassed],
    ["Certificates issued", totals.certificates],
    ["Completion rate", `${totals.completionRate}%`],
    ["Live courses today", totals.liveCourses],
  ];

  return (
    <div className="space-y-6">
      <form className="no-print flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium space-y-1">
          <span className="block">From</span>
          <input type="date" name="from" defaultValue={range.from} className="border rounded-md px-3 py-2" />
        </label>
        <label className="text-sm font-medium space-y-1">
          <span className="block">To</span>
          <input type="date" name="to" defaultValue={range.to} className="border rounded-md px-3 py-2" />
        </label>
        <label className="text-sm font-medium space-y-1">
          <span className="block">Sort by</span>
          <select name="sort" defaultValue={sort} className="border rounded-md px-3 h-[42px] bg-white">
            <option value="title">Title</option>
            <option value="enrollments">Most enrolments</option>
            <option value="completionRate">Highest completion rate</option>
            <option value="certificates">Most certificates</option>
          </select>
        </label>
        <Button type="submit" variant="outline">Show</Button>
        <PrintButton />
        <a href={`/api/admin/reports?from=${range.from}&to=${range.to}`} className="underline text-sm py-2">Download as CSV</a>
      </form>

      <header>
        <p className="text-2xl font-bold">F-<span className="text-shujaa">Shujaa</span></p>
        <h1 className="text-2xl font-bold mt-2">Impact report</h1>
        <p className="text-muted-foreground">{longDate(range.from)} to {longDate(range.to)}</p>
      </header>

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(([label, value]) => (
          <div key={label} className="border rounded-lg p-4 flex flex-col-reverse justify-end">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {rows.length === 0 ? (
        <p>No activity in this period.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4">Course</th>
                <th className="py-2 pr-4 text-right">Enrolments</th>
                <th className="py-2 pr-4 text-right">Completed</th>
                <th className="py-2 pr-4 text-right">Completion rate</th>
                <th className="py-2 text-right">Certificates</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-b">
                  <td className="py-2 pr-4 font-medium">{row.title}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{row.enrollments}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{row.completed}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{row.completionRate}%</td>
                  <td className="py-2 text-right tabular-nums">{row.certificates}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        New learners joined a course in this period. Active learners completed a lesson. The completion rate covers people who
        joined in this period and have finished so far. Certificates are counted by issue date, so some belong to people who joined earlier.
      </p>
    </div>
  );
};

export default ReportPage;
