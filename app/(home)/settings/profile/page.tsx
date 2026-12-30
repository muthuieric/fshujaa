import { auth } from "@clerk/nextjs/server";
import Page from "@/components/layout/Page";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/profile/ProfileForm";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";

const ProfileSettingsPage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const [t, profile] = await Promise.all([getT(), asUser(userId, (tx) => tx.skillsProfile.findUnique({ where: { userId } }))]);

  return (
    <Page title={t("My skills profile")} description={t("A page that shows employers what you've learned. It's private until you share it.")} narrow>
      <ProfileForm
        slug={profile?.slug ?? null}
        initial={{ headline: profile?.headline || "", portfolioUrl: profile?.portfolioUrl || "", isPublic: profile?.isPublic ?? false }}
      />
    </Page>
  );
};

export default ProfileSettingsPage;
