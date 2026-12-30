"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import FileUpload from "@/components/custom/FileUpload";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { errorMessage } from "@/lib/errorMessage";

const SubmissionForm = (props: { assignmentId: string; userId: string; content: string; fileUrl: string; isResubmit: boolean }) => {
  const t = useT();
  const router = useRouter();
  const [content, setContent] = useState(props.content);
  const [fileUrl, setFileUrl] = useState(props.fileUrl);
  const [isSending, setIsSending] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsSending(true);
      await axios.post("/api/submissions", { assignmentId: props.assignmentId, content, fileUrl: fileUrl || null });
      toast.success(t("Your work was handed in"));
      router.refresh();
    } catch (err) {
      console.log("Failed to submit work", err);
      toast.error(t(errorMessage(err)));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Your answer")}</span>
        <textarea rows={8} maxLength={20000} value={content} onChange={(e) => setContent(e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" />
      </label>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t("File (optional, up to 10 MB)")}</p>
        <FileUpload value={fileUrl} onChange={setFileUrl} folder={`submissions/${props.userId}`} />
      </div>
      <Button type="submit" disabled={isSending || (!content.trim() && !fileUrl)}>
        {t(props.isResubmit ? "Update my work" : "Hand in")}
      </Button>
    </form>
  );
};

export default SubmissionForm;
