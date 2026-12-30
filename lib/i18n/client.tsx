"use client";

import { createContext, useCallback, useContext } from "react";
import { translate, type Language } from "./index";

const LanguageContext = createContext<Language>("en");

export const LanguageProvider = ({ language, children }: { language: Language; children: React.ReactNode }) => (
  <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>
);

export const useLanguage = () => useContext(LanguageContext);

/** Translator for client components. */
export const useT = () => {
  const language = useLanguage();
  return useCallback(
    (text: string, values?: Record<string, string | number>) => translate(language, text, values),
    [language]
  );
};
