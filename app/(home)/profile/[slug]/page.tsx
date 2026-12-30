import type { Metadata } from "next";
import Page from "@/components/layout/Page";
import { Award } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeList } from "@/components/learning/Achievements";
import { getAchievements } from "@/lib/achievements";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

// Shared by link only, so search engines are told to leave it out
export const metadata: Metadata = { title: "Skills profile | F-Shujaa", robots: { index: false } };

const ProfilePage = async (props: { params: Promise<{ slug: string }> }) => {
  const { slug } = await props.params;
  const profile = await db.skillsProfile.findUnique({ where: { slug, isPublic: true } });
  if (!profile) return notFound();

  const [t, certificates, { badges }] = await Promise.all([
    getT(),
    db.certificate.findMany({ where: { studentId: profile.userId }, orderBy: { issuedAt: "desc" }, select: { certificateNo: true, courseTitle: true, issuedAt: true } }),
    getAchievements(profile.userId),
  ]);
  const earned = badges.filter((badge) => badge.isEarned);

  return (
    <Page
      title={profile.name}
      description={profile.headline && <p className="text-lg break-words">{profile.headline}</p>}
      narrow
    >
      {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-block underline break-all">{profile.portfolioUrl}</a>}
      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{t("Certificates")}</h2>
        {certificates.length === 0 && <p className="note">{t("No certificates yet.")}</p>}
        {certificates.map((certificate) => (
          <Link key={certificate.certificateNo} href={`/certificates/verify/${certificate.certificateNo}`} className="flex items-center gap-4 border rounded-md p-4 hover:bg-wall">
            <Award className="h-8 w-8 shrink-0 text-rust" />
            <span>
              <span className="block font-semibold">{certificate.courseTitle}</span>
              <span className="block text-sm text-muted-foreground">{certificate.issuedAt.toLocaleDateString("en-KE", { dateStyle: "long", timeZone: "Africa/Nairobi" })}</span>
            </span>
          </Link>
        ))}
      </section>
      {earned.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl font-extrabold">{t("Badges")}</h2>
          <BadgeList badges={earned} />
        </section>
      )}
    </Page>
  );
};

export default ProfilePage;
