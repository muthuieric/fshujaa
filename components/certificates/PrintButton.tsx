"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

const PrintButton = () => (
  <Button onClick={() => window.print()}>
    <Printer className="h-4 w-4 mr-2" />
    Print or save as PDF
  </Button>
);

export default PrintButton;
