import type { Metadata } from "next";
import Image from "next/image";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "About us | F-Shujaa" };

const AboutPage = async () => {
  const t = await getT();
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-10 md:px-8">
      <h1 className="text-4xl font-extrabold">{t("About Us")}</h1>
      <Image src="/1.webp" alt="" width={1200} height={675} sizes="(max-width: 768px) 100vw, 768px" className="aspect-video w-full rounded-md object-cover" />
      <p className="text-lg leading-relaxed">
        {t("FutureShujaa is an innovative e-learning platform designed to deliver tech skills training to students in informal settlements across Kenya. Our mission is to bridge the digital literacy gap and empower underserved communities with tools for economic and social advancement.")}
      </p>
      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{t("Our Vision")}</h2>
        <p className="leading-relaxed">
          {t("To create an equitable society by enabling access to quality digital education and reducing youth unemployment through scalable, interactive e-learning solutions.")}
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{t("Our Objectives")}</h2>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>{t("Empower students in informal settlements with market-relevant digital skills.")}</li>
          <li>{t("Bridge the gap caused by teacher shortages and outdated educational resources.")}</li>
        </ul>
      </section>
    </main>
  );
};

export default AboutPage;
