import Link from "next/link";
import Logo from "@/components/brand/Logo";

const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <main className="flex min-h-dvh flex-col items-center gap-8 bg-wall px-4 py-10">
    <Link href="/" aria-label="F-Shujaa" className="rounded-sm"><Logo className="text-2xl" /></Link>
    {children}
  </main>
);

export default AuthLayout;
