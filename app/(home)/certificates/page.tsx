import { getT } from "@/lib/i18n/server";
import { auth } from "@clerk/nextjs/server";
import { Award } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { asUser } from "@/lib/asUser";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";

const filters: ListFilter[] = [{ name: "sort", label: "Sort by", options: [["newest", "Newest"], ["oldest", "Oldest"], ["title", "Title"]] }];

const CertificatesPage = async (props: { searchParams: SearchParams }) => {
  const search = await readSearch(props.searchParams);
  const number = search.number;
  if (number) return redirect(`/certificates/verify/${encodeURIComponent(number)}`);

  const t = await getT();
  const { userId } = await auth();
  const sort = pick(search.sort, ["newest", "oldest", "title"]);
  const { certificates, ...list } = userId
    ? await asUser(userId, async (tx) => {
        const list = paginate(await tx.certificate.count({ where: { studentId: userId } }), search.page, 10);
        const certificates = await tx.certificate.findMany({
          where: { studentId: userId },
          orderBy: [sort === "title" ? { courseTitle: "asc" } : { issuedAt: sort === "oldest" ? "asc" : "desc" }, { id: "asc" }],
          skip: list.skip,
          take: list.take,
        });
        return { certificates, ...list };
      })
    : { certificates: [], ...paginate(0, "1") };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-10">
      {userId && (
        <section className="space-y-4">
          <h1 className="text-2xl font-bold">{t("My certificates")}</h1>
          {list.total > 1 && <ListControls search={search} filters={filters} />}
          {certificates.length === 0 && (
            <p className="text-muted-foreground">
              {t("Finish a course to earn its certificate.")}
            </p>
          )}
          {certificates.map((certificate) => (
            <Link
              key={certificate.id}
              href={`/certificates/verify/${certificate.certificateNo}`}
              className="flex items-center gap-4 border rounded-lg p-4 hover:bg-[#FFF8EB]"
            >
              <Award className="h-8 w-8 shrink-0 text-shujaa" />
              <div className="min-w-0">
                <p className="font-semibold">{certificate.courseTitle}</p>
                <p className="text-sm text-muted-foreground">{certificate.certificateNo}</p>
              </div>
            </Link>
          ))}
          <Pagination {...list} search={search} />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t("Check a certificate")}</h2>
        <form className="flex flex-col sm:flex-row gap-2">
          <input
            name="number"
            required
            aria-label={t("Certificate number")}
            placeholder="FS-2026-XXXXXXXXXX"
            className="flex-1 border rounded-md px-3 py-2 text-sm"
          />
          <Button type="submit">{t("Check")}</Button>
        </form>
      </section>
    </div>
  );
};

export default CertificatesPage;
