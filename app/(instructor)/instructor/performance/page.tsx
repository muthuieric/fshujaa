import { getPerformance } from "@/app/actions/getPerformance";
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
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Performance & Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <DataCard value={totalRevenue} label="Total Revenue" shouldFormat />
        <DataCard value={totalSales} label="Total Sales" />
        <DataCard value={totalEnrollments || 0} label="Enrollments" />
        <DataCard value={completionRate || 0} label="Completion Rate (%)" />
        <DataCard value={averageRating || 0} label="Average Rating" />
        <DataCard value={totalReviews || 0} label="Total Reviews" />
      </div>
      <div className="mt-4">
        <Chart data={data} />
      </div>
    </div>
  );
};

export default PerformancePage;