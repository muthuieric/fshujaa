import type { Metadata } from "next";
import Page from "@/components/layout/Page";
import { currentUser } from "@clerk/nextjs/server";
import ContactForm from "@/components/home/ContactForm";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Contact us | F-Shujaa" };

const ContactPage = async () => {
  const [t, user] = await Promise.all([getT(), currentUser()]);
  return (
    <Page title={t("Contact us")} description={t("Ask a question, report a problem or tell us what you think.")} narrow>
      <ContactForm initial={{ name: user?.fullName || "", email: user?.primaryEmailAddress?.emailAddress || "" }} />
    </Page>
  );
};

export default ContactPage;
