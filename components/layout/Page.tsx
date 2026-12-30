import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export const titleClass = "text-3xl font-extrabold leading-tight break-words md:text-4xl";

interface PageProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The page's main button, beside the title. */
  action?: React.ReactNode;
  back?: { href: string; label: string };
  /** For forms, lists and text, which are hard to read at full width. */
  narrow?: boolean;
  children?: React.ReactNode;
}

/**
 * The frame of every page except the home page: the title always has the same size and place.
 * Inside it, use `text-2xl font-extrabold` for section headings, `text-lg font-bold` for headings in a box,
 * `rounded-md border` for boxes, and the `field` and `note` classes for form fields and empty lists.
 */
const Page = ({ title, description, action, back, narrow, children }: PageProps) => (
  <main className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-8">
    <div className={cn("space-y-8", narrow && "max-w-3xl")}>
      <header className="space-y-3">
        {back && (
          <Link href={back.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" /> {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-3xl space-y-2">
            <h1 className={titleClass}>{title}</h1>
            {description && <div className="text-muted-foreground">{description}</div>}
          </div>
          {action}
        </div>
      </header>
      {children && <div className="space-y-6">{children}</div>}
    </div>
  </main>
);

export default Page;
