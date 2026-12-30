import { cookies } from "next/headers";
import { LANGUAGE_COOKIE, translate, type Language } from "./index";

export async function getLanguage(): Promise<Language> {
  return (await cookies()).get(LANGUAGE_COOKIE)?.value === "sw" ? "sw" : "en";
}

/** Translator for server components. */
export async function getT() {
  const language = await getLanguage();
  return (text: string, values?: Record<string, string | number>) => translate(language, text, values);
}
