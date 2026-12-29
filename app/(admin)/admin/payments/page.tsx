import type { Prisma } from "@prisma/client";
import { CheckRefund, RefundForm } from "@/components/admin/PaymentActions";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/formatPrice";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const labels = { PENDING: "Not paid", SUCCESS: "Paid", REFUND_PENDING: "Refund on its way", REFUNDED: "Refunded" };
const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["SUCCESS", "Paid"], ["REFUND_PENDING", "Refund on its way"], ["REFUNDED", "Refunded"], ["PENDING", "Not paid"], ["ALL", "All"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Newest"], ["oldest", "Oldest"], ["amount", "Largest"]] },
];

const AdminPaymentsPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("payments:manage");
  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["SUCCESS", "REFUND_PENDING", "REFUNDED", "PENDING", "ALL"]);
  const sort = pick(search.sort, ["newest", "oldest", "amount"]);
  const where: Prisma.PaymentWhereInput = {
    ...(status === "ALL" ? {} : { status }),
    ...(search.q ? { OR: [{ reference: contains(search.q) }, { courseTitle: contains(search.q) }] } : {}),
  };
  const list = paginate(await db.payment.count({ where }), search.page);
  const payments = await db.payment.findMany({
    where,
    orderBy: [sort === "amount" ? { amount: "desc" } : { createdAt: sort === "oldest" ? "asc" : "desc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
  });
  const [names, certificates] = await Promise.all([
    getUserNames(payments.map((payment) => payment.studentId)),
    db.certificate.findMany({ where: { OR: payments.map(({ studentId, courseId }) => ({ studentId, courseId })) }, select: { studentId: true, courseId: true } }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Payments ({list.total})</h1>
        <p className="text-sm text-muted-foreground mt-1">A refund sends the whole amount back through Paystack and closes the course to the student.</p>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search references and courses" />
      {payments.length === 0 && <p className="text-muted-foreground">No payments here.</p>}
      {payments.map((payment) => {
        const hasCertificate = certificates.some((row) => row.studentId === payment.studentId && row.courseId === payment.courseId);
        const price = formatPrice(payment.amount / 100);
        return (
          <div key={payment.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{names.get(payment.studentId) || "Former student"} · {payment.courseTitle}</p>
                <p className="text-sm text-muted-foreground break-all">
                  {(payment.paidAt || payment.createdAt).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" })} · {payment.reference}
                </p>
                {payment.refundReason && <p className="text-sm mt-1">Reason: {payment.refundReason}</p>}
              </div>
              <div className="text-right space-y-1">
                <p className="font-semibold">{price}</p>
                <Badge variant="outline">{labels[payment.status]}</Badge>
              </div>
            </div>
            {payment.status === "SUCCESS" && (
              <RefundForm paymentId={payment.id} summary={`${price} to ${names.get(payment.studentId) || "this student"}`} warning={hasCertificate ? "They've already earned the certificate, and will keep it." : ""} />
            )}
            {payment.status === "REFUND_PENDING" && <CheckRefund paymentId={payment.id} />}
          </div>
        );
      })}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AdminPaymentsPage;
