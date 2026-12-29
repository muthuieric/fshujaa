import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import type { Search } from "@/lib/listing";

export type ListFilter = { name: string; label: string; options: readonly (readonly [value: string, label: string])[] };

interface ListControlsProps {
  search: Search;
  filters?: ListFilter[];
  /** Shows a search box with this label. */
  searchLabel?: string;
  searchName?: string;
}

/** Search, filters and sorting for a list. A plain form, so it works before any scripts have loaded. */
const ListControls = async ({ search, filters = [], searchLabel, searchName = "q" }: ListControlsProps) => {
  const t = await getT();
  const isFiltered = !!search[searchName] || filters.some(({ name, options }) => search[name] && search[name] !== options[0][0]);

  return (
    <form className="flex flex-wrap items-end gap-3 text-sm">
      {searchLabel && (
        <label className="space-y-1 grow max-w-xs">
          <span className="block font-medium">{t(searchLabel)}</span>
          <input type="search" name={searchName} maxLength={100} defaultValue={search[searchName] || ""} className="w-full border rounded-md px-3 h-10 bg-white" />
        </label>
      )}
      {filters.map(({ name, label, options }) => (
        <label key={name} className="space-y-1">
          <span className="block font-medium">{t(label)}</span>
          <select name={name} defaultValue={search[name] || options[0][0]} className="border rounded-md px-3 h-10 bg-white">
            {options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}
          </select>
        </label>
      ))}
      <Button type="submit" variant="outline">{t("Show")}</Button>
      {isFiltered && <Link href="?" className="underline py-2.5">{t("Clear")}</Link>}
    </form>
  );
};

export default ListControls;
