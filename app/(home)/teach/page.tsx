import { auth } from "@clerk/nextjs/server";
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
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Teach on F-Shujaa")}</h1>
        <p className="mt-2 text-muted-foreground">{t("Tell us about yourself. We review every application before you can create courses.")}</p>
      </div>
      {application?.status === "PENDING" ? (
        <p className="border rounded-lg p-4 bg-[#FFF8EB]">{t("We've received your application. You'll get a notification when it's been reviewed.")}</p>
      ) : (
        <>
          {application?.status === "REJECTED" && (
            <div className="border rounded-lg p-4 bg-[#FFF8EB] space-y-1">
              <p className="font-medium">{t("Your last application wasn't approved. You can update it and apply again.")}</p>
              {application.note && <p className="text-sm whitespace-pre-wrap">{application.note}</p>}
            </div>
          )}
          <ApplicationForm name={application?.name || ""} bio={application?.bio || ""} />
        </>
      )}
    </div>
  );
};

export default TeachPage;
