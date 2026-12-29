import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/profile/ProfileForm";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";

const ProfileSettingsPage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const [t, profile] = await Promise.all([getT(), asUser(userId, (tx) => tx.skillsProfile.findUnique({ where: { userId } }))]);

  return (
    <div className="max-w-xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("My skills profile")}</h1>
        <p className="mt-1 text-muted-foreground">{t("A page that shows employers what you've learned. It's private until you share it.")}</p>
      </div>
      <ProfileForm
        slug={profile?.slug ?? null}
        initial={{ headline: profile?.headline || "", portfolioUrl: profile?.portfolioUrl || "", isPublic: profile?.isPublic ?? false }}
      />
    </div>
  );
};

export default ProfileSettingsPage;
