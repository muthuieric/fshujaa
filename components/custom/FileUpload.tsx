"use client";

import { upload } from "@vercel/blob/client";
import axios from "axios";
import { FileCheck, Loader2, Upload } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import toast from "react-hot-toast";

import { useT } from "@/lib/i18n/client";

interface FileUploadProps {
  value: string;
  onChange: (url: string) => void;
  /** Where the file goes, such as images/<course id>. The server checks it. */
  folder: string;
}

const FileUpload = ({ value, onChange, folder }: FileUploadProps) => {
  const t = useT();
  const id = useId();
  const [progress, setProgress] = useState<number | null>(null);
  const isImage = folder.startsWith("images/");

  const onSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      setProgress(0);
      const name = file.name.replace(/[^\w.-]+/g, "-").slice(-80);
      const onUploadProgress = ({ percentage }: { percentage: number }) => setProgress(Math.round(percentage));

      if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_LOCAL_FILES === "true") {
        const { data } = await axios.put("/api/uploads", file, {
          params: { pathname: `${folder}/${name}` },
          headers: { "Content-Type": file.type },
          onUploadProgress: (event) => onUploadProgress({ percentage: (event.progress ?? 0) * 100 }),
        });
        onChange(`/api/files/${data.pathname}`);
        return;
      }

      const blob = await upload(`${folder}/${name}`, file, {
        access: "private",
        handleUploadUrl: "/api/uploads",
        multipart: file.size > 5 * 1024 * 1024,
        onUploadProgress,
      });
      onChange(`/api/files/${blob.pathname}`);
    } catch (err) {
      console.log("Failed to upload", err);
      toast.error(t("Upload failed. Check the file type and size, then try again."));
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="space-y-3">
      {value && isImage && (
        <Image src={value} alt="" width={280} height={200} className="w-[280px] h-[200px] object-cover rounded-xl" />
      )}
      {value && !isImage && (
        <p className="flex items-center gap-2 text-sm font-medium text-green-700">
          <FileCheck className="h-4 w-4" /> {t("File attached")}
        </p>
      )}
      <label
        htmlFor={id}
        className="flex items-center justify-center gap-2 w-[280px] border-2 border-dashed rounded-lg p-5 text-sm cursor-pointer hover:bg-[#FFF8EB] focus-within:ring-2 focus-within:ring-ring"
      >
        {progress === null ? <Upload className="h-4 w-4" /> : <Loader2 className="h-4 w-4 animate-spin" />}
        {progress === null ? t(value ? "Replace file" : "Choose a file") : `${progress}%`}
        <input
          id={id}
          type="file"
          accept={isImage ? "image/jpeg,image/png,image/webp,image/gif" : undefined}
          disabled={progress !== null}
          onChange={onSelect}
          className="sr-only"
        />
      </label>
    </div>
  );
};

export default FileUpload;
