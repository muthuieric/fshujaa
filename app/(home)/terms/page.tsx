import type { Metadata } from "next";
import Page from "@/components/layout/Page";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms of use | F-Shujaa" };

// DRAFT: have a lawyer check this, and agree the refund policy, before you start charging students.
export default function TermsPage() {
  return (
    <Page title="Terms of use" narrow>
      <article className="rich-text">
      <p>By using F-Shujaa, you agree to these terms.</p>

      <h2>Your account</h2>
      <p>Use your real name if you want a certificate. Keep your sign-in details to yourself. If you&apos;re under 18, a parent or guardian must agree first.</p>

      <h2>Learning honestly</h2>
      <p>Hand in your own work. We may cancel a certificate that was earned by cheating.</p>

      <h2>Being respectful</h2>
      <p>Don&apos;t post insults, threats, private information, spam or anything illegal. Use Report if you see it. We may remove posts and close accounts that break these rules.</p>

      <h2>Course materials</h2>
      <p>Lessons and files belong to their instructors. You can use them to learn, but not copy, share or sell them.</p>

      <h2>Paid courses</h2>
      <p>Prices are in Kenyan shillings. A course unlocks once your payment is confirmed. If we refund you, the money goes back through Paystack and the course closes. If something goes wrong with a payment, email <a href="mailto:futureshujaa@gmail.com">futureshujaa@gmail.com</a>.</p>

      <h2>Certificates</h2>
      <p>A certificate shows that you finished a course on F-Shujaa. It isn&apos;t a government or university qualification.</p>

      <h2>Teaching</h2>
      <p>Instructors must own what they publish or have permission to use it. We review new courses and may take down any that break these terms.</p>

      <p>See also our <Link href="/privacy">privacy page</Link>.</p>
      </article>
    </Page>
  );
}
