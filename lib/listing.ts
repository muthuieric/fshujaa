export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export type Search = Record<string, string>;

/** The address's ?name=value pairs as plain text. Repeated or missing ones become empty. */
export async function readSearch(searchParams: SearchParams): Promise<Search> {
  const entries = Object.entries(await searchParams).map(([name, value]) => [name, typeof value === "string" ? value.trim().slice(0, 100) : ""]);
  return Object.fromEntries(entries);
}

/** Only values we offer are used, so nothing from the address reaches a query unchecked. The first is the default. */
export const pick = <T extends string>(value: string | null | undefined, allowed: readonly T[]): T => allowed.find((item) => item === value) ?? allowed[0];

/** Keeps the page number within range, even if the list got shorter. */
export function paginate(total: number, requested: string | null | undefined, size = 20) {
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(requested)) || 1));
  return { page, pages, total, skip: (page - 1) * size, take: size };
}

export const contains = (text: string) => ({ contains: text, mode: "insensitive" as const });
