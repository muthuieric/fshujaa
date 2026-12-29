import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import Pagination from "@/components/custom/Pagination";
import { asUser } from "@/lib/asUser";
import { formatPrice } from "@/lib/formatPrice";
import { getT } from "@/lib/i18n/server";
import { paginate, readSearch, type SearchParams } from "@/lib/listing";

const labels = { PENDING: "Not finished", SUCCESS: "Paid", REFUND_PENDING: "Refund on its way", REFUNDED: "Refunded" };

const PaymentsPage = async (props: { searchParams: SearchParams }) => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const [t, search] = await Promise.all([getT(), readSearch(props.searchParams)]);
  // Checkouts that were opened and never paid aren't worth showing
  const where = { studentId: userId, status: { not: "PENDING" as const } };
  const { payments, ...list } = await asUser(userId, async (tx) => {
    const list = paginate(await tx.payment.count({ where }), search.page);
    return { ...list, payments: await tx.payment.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip: list.skip, take: list.take }) };
  });

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-5">
      <h1 className="text-2xl font-bold">{t("My payments")}</h1>
      {payments.length === 0 && <p className="text-muted-foreground">{t("No payments yet.")}</p>}
      {payments.map((payment) => (
        <div key={payment.id} className="flex flex-wrap justify-between gap-3 border rounded-lg p-4">
          <div className="min-w-0">
            <p className="font-semibold">{payment.courseTitle}</p>
            <p className="text-sm text-muted-foreground break-all">
              {(payment.paidAt || payment.createdAt).toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" })} · {payment.reference}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold">{formatPrice(payment.amount / 100)}</p>
            <p className="text-sm">{t(labels[payment.status])}</p>
          </div>
        </div>
      ))}
      <Pagination {...list} search={search} />
      <p className="text-sm">{t("Something wrong with a payment?")} <Link href="/contact" className="underline">{t("Contact us")}</Link></p>
    </div>
  );
};

export default PaymentsPage;
