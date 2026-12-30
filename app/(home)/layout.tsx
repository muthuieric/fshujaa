import Footer from "@/components/home/Footer";
import Topbar from "@/components/layout/Topbar";

const HomeLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-dvh flex-col">
    <Topbar />
    <div className="flex-1">{children}</div>
    <Footer />
  </div>
);

export default HomeLayout;
