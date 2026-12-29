import { NextRequest, NextResponse } from "next/server";
import { getImpactReport, parseRange } from "@/lib/report";
import { handle } from "@/lib/api";
import { requirePermission } from "@/lib/roles";

// Quotes a value, and stops spreadsheets treating a course title as a formula
const cell = (value: string | number) => {
  const text = typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export const GET = (req: NextRequest) => handle("IMPACT_REPORT", async () => {
  await requirePermission("reports:view");

  const range = parseRange(req.nextUrl.searchParams.get("from"), req.nextUrl.searchParams.get("to"));
  const { rows } = await getImpactReport(range);
  const lines = [
    ["Course", "Enrolments", "Completed", "Completion rate (%)", "Certificates issued"],
    ...rows.map((row) => [row.title, row.enrollments, row.completed, row.completionRate, row.certificates]),
  ];

  return new NextResponse("\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="f-shujaa-impact-${range.from}-to-${range.to}.csv"`,
    },
  });
});
