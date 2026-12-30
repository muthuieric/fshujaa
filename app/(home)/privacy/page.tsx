import type { Metadata } from "next";
import Page from "@/components/layout/Page";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy | F-Shujaa" };

// DRAFT: have a lawyer check this against Kenya's Data Protection Act, 2019 before real students sign up.
export default function PrivacyPage() {
  return (
    <Page title="Privacy" narrow>
      <article className="rich-text">
      <p>This page explains what F-Shujaa keeps about you, why, and what you can do about it.</p>

      <h2>What we keep</h2>
      <ul>
        <li>Your name, email address and sign-in details</li>
        <li>The courses you join, lessons you finish, quiz answers and scores, assignments and certificates</li>
        <li>What you post in discussions and reviews, and your private lesson notes</li>
        <li>Whether you&apos;re 18 or older and, if you aren&apos;t, your parent or guardian&apos;s name, contact and answer</li>
        <li>Messages you send us from the contact page, for up to a year</li>
        <li>For a short time, a scrambled form of your internet address, to stop people flooding the contact form</li>
        <li>Groups you join, courses you save, and your skills profile if you make one</li>
        <li>Your phone number, if you turn on SMS reminders</li>
        <li>What you paid for and when. Paystack handles your card or M-Pesa details, and we never see them</li>
        <li>Your application, if you apply to teach</li>
      </ul>

      <h2>Why we keep it</h2>
      <p>To run your courses, mark your work, issue certificates, take payments, send the reminders you allow, and keep the site safe. We don&apos;t sell your information or show adverts.</p>

      <h2>Who can see it</h2>
      <ul>
        <li>Instructors see the names, progress and work of students in their own courses</li>
        <li>If you join a group, its leader sees your name and your progress in that group&apos;s courses, until you leave</li>
        <li>If you share your skills profile, anyone with the link sees your name, certificates, badges and what you wrote on it</li>
        <li>Other students in a course see your name on discussion posts</li>
        <li>Anyone with your certificate number can see your name, the course and the date</li>
        <li>Reports we share with partners contain totals only, never names</li>
      </ul>

      <h2>Companies that help us</h2>
      <p>
        We use Clerk for sign-in, Vercel and Neon to run the site and store data, Mux and YouTube for video, Paystack for payments,
        Resend for email, Africa&apos;s Talking for SMS and OpenAI for the AI tutor. If you use the AI tutor, your question is sent to OpenAI,
        so don&apos;t include personal details. Some of these companies store data outside Kenya.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Download or delete your data in <Link href="/settings/account">Privacy and data</Link></li>
        <li>Turn reminders on or off in <Link href="/settings/reminders">Reminders</Link></li>
        <li>Ask us to correct something, or raise a concern, at <a href="mailto:futureshujaa@gmail.com">futureshujaa@gmail.com</a></li>
        <li>Complain to Kenya&apos;s Office of the Data Protection Commissioner</li>
      </ul>
      <p>We keep your data until you delete your account. Payment records stay after that, without your name.</p>

      <h2>Under 18</h2>
      <p>If you&apos;re under 18, we ask for a parent or guardian&apos;s name and contact and send them a private link. You can&apos;t join courses or post until they agree. They can change their mind with the same link.</p>

      <h2>On your device</h2>
      <p>We use cookies to keep you signed in and remember your language. Lessons you save for offline stay on your device until you remove them, so remove them if you share a phone or computer.</p>
      </article>
    </Page>
  );
}
