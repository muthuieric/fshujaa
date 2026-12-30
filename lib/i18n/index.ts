import { sw } from "./sw";

export type Language = "en" | "sw";
export const LANGUAGE_COOKIE = "lang";

/** The English text is the key, so anything not translated yet simply shows in English. */
export function translate(language: Language, text: string, values?: Record<string, string | number>) {
  const template = language === "sw" ? sw[text] ?? text : text;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}
