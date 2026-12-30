"use client";

import { Button } from "@/components/ui/button";
import type { ReviewStatus } from "@prisma/client";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/errorMessage";

interface PublishButtonProps {
  disabled: boolean;
  courseId: string;
  sectionId?: string;
  isPublished: boolean;
  /** Set for courses, which an admin approves before they first go live. */
  reviewStatus?: ReviewStatus;
  page: string;
}

const PublishButton = ({
  disabled,
  courseId,
  sectionId,
  isPublished,
  reviewStatus,
  page,
}: PublishButtonProps) => {
  const router = useRouter();
  const needsReview = !!reviewStatus && reviewStatus !== "APPROVED";
  const isPending = !isPublished && reviewStatus === "PENDING";
  const [isLoading, setIsLoading] = useState(false);

  const onClick = async () => {
    let url = `/api/courses/${courseId}`;
    if (page === "Section") {
      url += `/sections/${sectionId}`;
    }

    try {
      setIsLoading(true);
      const res = await axios.post(`${url}/${isPublished ? "unpublish" : "publish"}`);
      const isWaiting = !isPublished && !res.data.isPublished;
      toast.success(isWaiting ? "Sent for review" : `${page} ${isPublished ? "unpublished" : "published"}`);
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
      console.log(
        `Failed to ${isPublished ? "unpublish" : "publish"} ${page}`,
        err
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      disabled={(disabled && !isPublished) || isLoading || isPending}
      onClick={onClick}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : isPublished ? "Unpublish" : isPending ? "In review" : needsReview ? "Submit for review" : "Publish"}
    </Button>
  );
};

export default PublishButton;
