import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import ContactForm from "@/components/home/ContactForm";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Contact us | F-Shujaa" };

const ContactPage = async () => {
  const [t, user] = await Promise.all([getT(), currentUser()]);
  return (
    <div className="max-w-xl mx-auto px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Contact us")}</h1>
        <p className="mt-1 text-muted-foreground">{t("Ask a question, report a problem or tell us what you think.")}</p>
      </div>
      <ContactForm initial={{ name: user?.fullName || "", email: user?.primaryEmailAddress?.emailAddress || "" }} />
    </div>
  );
};

export default ContactPage;
