"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";

const paints = [
  { name: "orange", background: "#f97316", text: "#12202f" },
  { name: "blue", background: "#123c69", text: "#ffffff" },
  { name: "green", background: "#0f6b4f", text: "#ffffff" },
  { name: "yellow", background: "#ffc93c", text: "#12202f" },
];

/** A first taste of a lesson: change the code and the kiosk's sign repaints itself. */
const SignPainter = () => {
  const t = useT();
  const [name, setName] = useState("Mama Achieng");
  const [offer, setOffer] = useState("Fresh chapati every day");
  const [paint, setPaint] = useState(paints[0]);
  const field = "min-w-0 rounded-sm bg-white/10 px-1.5 py-1 text-sun placeholder:text-white/50 focus-visible:ring-sun focus-visible:ring-offset-0";

  return (
    <div className="overflow-hidden rounded-md border-2 border-foreground bg-paint-dark">
      <div className="bg-wall p-5 sm:p-8" aria-live="polite">
        {/* The kiosk: a painted board above a shutter */}
        <div className="mx-auto max-w-md">
          <div
            className="flex min-h-36 flex-col items-center justify-center gap-1 rounded-sm border-[6px] border-white px-4 py-5 text-center shadow-[0_6px_0_rgba(18,32,47,0.25)] transition-colors duration-300"
            style={{ background: paint.background, color: paint.text }}
          >
            <p className="max-w-full break-words text-3xl font-extrabold leading-none sm:text-4xl">{name || " "}</p>
            <p className="max-w-full break-words text-base font-medium sm:text-lg">{offer || " "}</p>
          </div>
          <div aria-hidden="true" className="mx-3 h-12 bg-[repeating-linear-gradient(90deg,#7c98a6_0_6px,#93adba_6px_12px)] sm:h-16" />
        </div>
      </div>
      <div className="space-y-2 p-4 font-mono text-[15px] text-white sm:p-5">
        <label className="flex items-center gap-1">
          <span aria-hidden="true">&lt;h1&gt;</span>
          <span className="sr-only">{t("Name on the sign")}</span>
          <input className={`flex-1 ${field}`} maxLength={28} value={name} onChange={(e) => setName(e.target.value)} />
          <span aria-hidden="true">&lt;/h1&gt;</span>
        </label>
        <label className="flex items-center gap-1">
          <span aria-hidden="true">&lt;p&gt;</span>
          <span className="sr-only">{t("What the kiosk sells")}</span>
          <input className={`flex-1 ${field}`} maxLength={44} value={offer} onChange={(e) => setOffer(e.target.value)} />
          <span aria-hidden="true">&lt;/p&gt;</span>
        </label>
        <label className="flex flex-wrap items-center gap-1.5">
          <span aria-hidden="true">background:</span>
          <span className="sr-only">{t("Colour of the sign")}</span>
          <select className={`h-9 ${field}`} value={paint.name} onChange={(e) => setPaint(paints.find((item) => item.name === e.target.value) || paints[0])}>
            {paints.map((item) => <option key={item.name} value={item.name} className="text-foreground">{item.name}</option>)}
          </select>
          <span aria-hidden="true">;</span>
        </label>
      </div>
    </div>
  );
};

export default SignPainter;
