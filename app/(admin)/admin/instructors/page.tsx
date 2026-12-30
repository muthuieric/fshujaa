import type { InstructorStatus, Prisma } from "@prisma/client";
import ReviewActions from "@/components/admin/ReviewActions";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";

const labels: Record<InstructorStatus, string> = { PENDING: "Waiting", APPROVED: "Approved", REJECTED: "Declined" };
const filters: ListFilter[] = [
  { name: "status", label: "Status", options: [["PENDING", "Waiting"], ["APPROVED", "Approved"], ["REJECTED", "Declined"], ["ALL", "All"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Waiting longest"], ["newest", "Newest"], ["name", "Name"]] },
];

const AdminInstructorsPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("approvals:manage");
  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["PENDING", "APPROVED", "REJECTED", "ALL"]);
  const sort = pick(search.sort, ["oldest", "newest", "name"]);
  const where: Prisma.InstructorWhereInput = {
    ...(status === "ALL" ? {} : { status }),
    ...(search.q ? { OR: [{ name: contains(search.q) }, { email: contains(search.q) }] } : {}),
  };

  const list = paginate(await db.instructor.count({ where }), search.page);
  const instructors = await db.instructor.findMany({
    where,
    orderBy: [sort === "name" ? { name: "asc" } : { createdAt: sort === "newest" ? "desc" : "asc" }, { userId: "asc" }],
    skip: list.skip,
    take: list.take,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Instructors ({list.total})</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Removing access stops someone creating or editing courses. Their live courses stay up until you take them down.
        </p>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search names and emails" />
      {instructors.length === 0 && <p className="text-muted-foreground">Nobody here.</p>}
      {instructors.map((instructor) => (
        <div key={instructor.userId} className="border rounded-lg p-4 space-y-3">
          <div className="flex justify-between gap-3">
            <div>
              <p className="font-semibold">{instructor.name}</p>
              <p className="text-sm text-muted-foreground">{instructor.email}</p>
            </div>
            <Badge variant="outline" className="self-start">{labels[instructor.status]}</Badge>
          </div>
          <p className="text-sm whitespace-pre-wrap">{instructor.bio}</p>
          <ReviewActions
            url={`/api/admin/instructors/${instructor.userId}`}
            showApprove={instructor.status !== "APPROVED"}
            showReject={instructor.status !== "REJECTED"}
            rejectLabel={instructor.status === "APPROVED" ? "Remove access" : "Decline"}
          />
        </div>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AdminInstructorsPage;
