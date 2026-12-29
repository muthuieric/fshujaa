import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import type { Search } from "@/lib/listing";
import { cn } from "@/lib/utils";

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

  // On phones, several filters would push the list off the screen
  const canCollapse = !!searchLabel && filters.length > 1;

  return (
    <form className="group grid grid-cols-2 items-end gap-3 text-sm sm:flex sm:flex-wrap">
      {searchLabel && (
        <label className="space-y-1 col-span-2 grow sm:max-w-xs">
          <span className="block font-medium">{t(searchLabel)}</span>
          <input type="search" name={searchName} maxLength={100} defaultValue={search[searchName] || ""} className="w-full border border-input rounded-md px-3 h-11 bg-white text-base sm:text-sm" />
        </label>
      )}
      {canCollapse && (
        // A checkbox, so opening the filters works without scripts too
        <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-input px-3 font-bold has-[:checked]:bg-wall has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring sm:hidden">
          <input type="checkbox" defaultChecked={isFiltered} className="sr-only" />
          <SlidersHorizontal aria-hidden="true" className="h-4 w-4" /> {t("Filters")}
        </label>
      )}
      {filters.map(({ name, label, options }) => (
        <label key={name} className={cn("space-y-1", canCollapse && "max-sm:hidden max-sm:group-has-[input:checked]:order-1 max-sm:group-has-[input:checked]:block")}>
          <span className="block font-medium">{t(label)}</span>
          <select name={name} defaultValue={search[name] || options[0][0]} className="w-full border border-input rounded-md px-3 h-11 bg-white">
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
