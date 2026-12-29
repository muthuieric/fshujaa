"use client";

import { useT } from "@/lib/i18n/client";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

const PrintButton = () => {
  const t = useT();
  return (
  <Button onClick={() => window.print()}>
    <Printer className="h-4 w-4 mr-2" />
    {t("Print or save as PDF")}
  </Button>
  );
};

export default PrintButton;
