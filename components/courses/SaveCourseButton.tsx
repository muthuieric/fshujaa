"use client";

import axios from "axios";
import { Bookmark } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

const SaveCourseButton = ({ courseId, initial }: { courseId: string; initial: boolean }) => {
  const t = useT();
  const [isSaved, setIsSaved] = useState(initial);
  const { isBusy, run } = useAction();
  const onClick = async () => {
    if (await run(() => axios.put("/api/saved-courses", { courseId, isSaved: !isSaved }))) setIsSaved(!isSaved);
  };
  return (
    <Button type="button" size="lg" variant="outline" disabled={isBusy} aria-pressed={isSaved} onClick={onClick}>
      <Bookmark className={`h-4 w-4 mr-2 ${isSaved ? "fill-current" : ""}`} />{t(isSaved ? "Saved" : "Save for later")}
    </Button>
  );
};

export default SaveCourseButton;
