"use client";

import { useRouter } from "next/navigation";
import { LANGUAGE_COOKIE, type Language } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/client";

const LanguageSwitch = () => {
  const router = useRouter();
  const language = useLanguage();

  const change = (next: Language) => {
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <select
      aria-label="Language / Lugha"
      value={language}
      onChange={(e) => change(e.target.value as Language)}
      className="h-11 rounded-md border border-transparent bg-background px-1 text-sm font-medium hover:border-input"
    >
      <option value="en">English</option>
      <option value="sw">Kiswahili</option>
    </select>
  );
};

export default LanguageSwitch;
