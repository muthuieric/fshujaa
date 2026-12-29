import type { Metadata } from "next";
import OfflineLessons from "@/components/pwa/OfflineLessons";

export const metadata: Metadata = { title: "Offline lessons | F-Shujaa" };

export default function OfflinePage() {
  return <OfflineLessons />;
}
