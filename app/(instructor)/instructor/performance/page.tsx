import { getPerformance } from "@/app/actions/getPerformance";
import Page from "@/components/layout/Page";
import Chart from "@/components/performance/Chart";
import DataCard from "@/components/performance/DataCard";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const PerformancePage = async () => {
  const { userId } = await auth();

  if (!userId) {
    return redirect("/sign-in");
  }

  const {
    data,
    totalRevenue,
    totalSales,
    totalEnrollments,
    averageRating,
    totalReviews,
    completionRate,
  } = await getPerformance(userId);

  return (
    <Page title={<>Performance</>}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <DataCard value={totalRevenue} label="Total Revenue" shouldFormat />
        <DataCard value={totalSales} label="Total Sales" />
        <DataCard value={totalEnrollments || 0} label="Enrollments" />
        <DataCard value={completionRate || 0} label="Completion Rate (%)" />
        <DataCard value={averageRating || 0} label="Average Rating" />
        <DataCard value={totalReviews || 0} label="Total Reviews" />
      </div>
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold">Earnings by course</h2>
        {data.length > 0 ? <Chart data={data} /> : <p className="note">No sales yet. Earnings appear here after someone buys a course.</p>}
      </section>
    </Page>
  );
};

export default PerformancePage;