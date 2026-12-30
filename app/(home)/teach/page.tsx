import { auth } from "@clerk/nextjs/server";
import Page from "@/components/layout/Page";
import { redirect } from "next/navigation";

import ApplicationForm from "@/components/instructor/ApplicationForm";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { hasPermission } from "@/lib/roles";

const TeachPage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  if (await hasPermission("courses:teach")) return redirect("/instructor/courses");

  const t = await getT();
  const application = await db.instructor.findUnique({ where: { userId } });

  return (
    <Page title={t("Teach on F-Shujaa")} description={t("Tell us about yourself. We review every application before you can create courses.")} narrow>
      {application?.status === "PENDING" ? (
        <p className="border rounded-md p-4 bg-wall">{t("We've received your application. You'll get a notification when it's been reviewed.")}</p>
      ) : (
        <>
          {application?.status === "REJECTED" && (
            <div className="border rounded-md p-4 bg-wall space-y-1">
              <p className="font-medium">{t("Your last application wasn't approved. You can update it and apply again.")}</p>
              {application.note && <p className="text-sm whitespace-pre-wrap">{application.note}</p>}
            </div>
          )}
          <ApplicationForm name={application?.name || ""} bio={application?.bio || ""} />
        </>
      )}
    </Page>
  );
};

export default TeachPage;
