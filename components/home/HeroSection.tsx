import Link from "next/link";
import SignPainter from "@/components/home/SignPainter";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

const HeroSection = async () => {
  const t = await getT();
  return (
    <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 py-8 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-16">
      <div className="space-y-5">
        <h1 className="text-[2.5rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl">{t("Build a real web page on the phone in your hand")}</h1>
        <p className="max-w-[46ch] text-lg text-muted-foreground">
          {t("F-Shujaa teaches tech skills in short lessons you can afford to open. Start with this sign: change the words in the code and watch it repaint.")}
        </p>
        <Link href="/coursescategory" className="inline-block pt-1"><Button size="lg">{t("See the courses")}</Button></Link>
      </div>
      <SignPainter />
    </section>
  );
};

export default HeroSection;
