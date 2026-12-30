import Logo from "@/components/brand/Logo";

/** The top of pages that have to work without the full menu. */
const SimpleHeader = ({ href = "/" }: { href?: string }) => (
  <header className="border-b bg-background">
    <div className="mx-auto flex h-16 max-w-[1400px] items-center px-4 md:px-8">
      {/* A full page load, so it works again as soon as the connection does */}
      <a href={href} aria-label="F-Shujaa" className="rounded-sm"><Logo /></a>
    </div>
  </header>
);

export default SimpleHeader;
