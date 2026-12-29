import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { BadgeCheck, XCircle } from "lucide-react";
import Link from "next/link";

import PrintButton from "@/components/certificates/PrintButton";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Certificate | F-Shujaa",
  robots: { index: false },
};

const VerifyCertificatePage = async (props: { params: Promise<{ certificateNo: string }> }) => {
  const params = await props.params;
  const t = await getT();
  const certificate = await db.certificate.findUnique({
    where: { certificateNo: decodeURIComponent(params.certificateNo).trim().toUpperCase() },
  });

  if (!certificate) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center space-y-3">
        <XCircle className="h-10 w-10 mx-auto text-red-600" />
        <h1 className="text-2xl font-bold">{t("Certificate not found")}</h1>
        <p className="text-muted-foreground">
          {t("No F-Shujaa certificate has this number. Check it and try again.")}
        </p>
        <Link href="/certificates" className="text-shujaa underline">{t("Check another number")}</Link>
      </div>
    );
  }

  const issued = certificate.issuedAt.toLocaleDateString("en-KE", {
    dateStyle: "long",
    timeZone: "Africa/Nairobi",
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-medium text-green-700">
          <BadgeCheck className="h-5 w-5" /> {t("This certificate is valid")}
        </p>
        <PrintButton />
      </div>

      <section id="certificate" className="border-8 border-double border-shujaa bg-white px-6 py-12 md:p-16 text-center">
        <p className="text-3xl font-bold text-gray-800">
          F-<span className="text-shujaa">Shujaa</span>
        </p>
        <h1 className="mt-8 text-3xl md:text-4xl font-bold">Certificate of Completion</h1>
        <p className="mt-8 text-muted-foreground">This certifies that</p>
        <p className="mt-2 text-2xl md:text-4xl font-semibold break-words">{certificate.studentName}</p>
        <p className="mt-6 text-muted-foreground">has completed the course</p>
        <p className="mt-2 text-xl md:text-2xl font-semibold break-words">{certificate.courseTitle}</p>
        <div className="mt-12 flex flex-col sm:flex-row justify-between gap-6 text-sm">
          <div>
            <p className="font-semibold">{issued}</p>
            <p className="text-muted-foreground">Date issued</p>
          </div>
          {certificate.instructorName && (
            <div>
              <p className="font-semibold">{certificate.instructorName}</p>
              <p className="text-muted-foreground">Instructor</p>
            </div>
          )}
          <div>
            <p className="font-semibold">{certificate.certificateNo}</p>
            <p className="text-muted-foreground">Certificate number</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VerifyCertificatePage;
