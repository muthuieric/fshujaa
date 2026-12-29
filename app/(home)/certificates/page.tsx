import { auth } from "@clerk/nextjs/server";
import { Award } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";

const CertificatesPage = async ({ searchParams }: { searchParams: { number?: string } }) => {
  const number = typeof searchParams.number === "string" ? searchParams.number.trim() : "";
  if (number) return redirect(`/certificates/verify/${encodeURIComponent(number)}`);

  const { userId } = auth();
  const certificates = userId
    ? await db.certificate.findMany({ where: { studentId: userId }, orderBy: { issuedAt: "desc" } })
    : [];

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-10">
      {userId && (
        <section className="space-y-4">
          <h1 className="text-2xl font-bold">My certificates</h1>
          {certificates.length === 0 && (
            <p className="text-muted-foreground">
              Complete every lesson in a course to earn its certificate.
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
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Check a certificate</h2>
        <form className="flex flex-col sm:flex-row gap-2">
          <input
            name="number"
            required
            aria-label="Certificate number"
            placeholder="FS-2026-XXXXXXXXXX"
            className="flex-1 border rounded-md px-3 py-2 text-sm"
          />
          <Button type="submit">Check</Button>
        </form>
      </section>
    </div>
  );
};

export default CertificatesPage;
