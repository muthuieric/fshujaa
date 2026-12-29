import type { Metadata } from "next";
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
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold break-words">{profile.name}</h1>
        {profile.headline && <p className="text-lg break-words">{profile.headline}</p>}
        {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-block underline break-all">{profile.portfolioUrl}</a>}
      </header>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t("Certificates")}</h2>
        {certificates.length === 0 && <p className="text-muted-foreground">{t("No certificates yet.")}</p>}
        {certificates.map((certificate) => (
          <Link key={certificate.certificateNo} href={`/certificates/verify/${certificate.certificateNo}`} className="flex items-center gap-4 border rounded-lg p-4 hover:bg-[#FFF8EB]">
            <Award className="h-8 w-8 shrink-0 text-shujaa" />
            <span>
              <span className="block font-semibold">{certificate.courseTitle}</span>
              <span className="block text-sm text-muted-foreground">{certificate.issuedAt.toLocaleDateString("en-KE", { dateStyle: "long", timeZone: "Africa/Nairobi" })}</span>
            </span>
          </Link>
        ))}
      </section>
      {earned.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">{t("Badges")}</h2>
          <BadgeList badges={earned} />
        </section>
      )}
    </div>
  );
};

export default ProfilePage;
