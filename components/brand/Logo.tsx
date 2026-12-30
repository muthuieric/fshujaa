import { cn } from "@/lib/utils";

/** The name, set like a painted sign. */
const Logo = ({ className }: { className?: string }) => (
  <span className={cn("inline-block rounded-sm bg-shujaa px-2 pb-1 pt-0.5 text-xl font-extrabold leading-none tracking-tight text-foreground shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]", className)}>
    F-Shujaa
  </span>
);

export default Logo;
