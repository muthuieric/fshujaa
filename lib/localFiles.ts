import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Keeps uploads in .local-files while you work on your own computer, so Vercel Blob isn't needed.
 * Never used on the live site.
 */
export const usesLocalFiles = () => process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_LOCAL_FILES === "true";

const types: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif",
  pdf: "application/pdf", txt: "text/plain; charset=utf-8", csv: "text/csv; charset=utf-8", zip: "application/zip",
  mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg",
};

function toDiskPath(pathname: string) {
  const parts = pathname.split("/");
  if (!parts.every((part) => /^[\w.-]+$/.test(part) && !/^\.+$/.test(part))) throw new Error("Invalid file path");
  return path.join(process.cwd(), ".local-files", ...parts);
}

export async function saveLocalFile(pathname: string, contents: ArrayBuffer) {
  const target = toDiskPath(pathname);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(contents));
}

export async function readLocalFile(pathname: string) {
  try {
    const contents = await readFile(toDiskPath(pathname));
    const extension = pathname.split(".").pop()?.toLowerCase() || "";
    return { contents, contentType: types[extension] || "application/octet-stream" };
  } catch {
    return null;
  }
}

export const deleteLocalFolder = (pathname: string) => rm(toDiskPath(pathname), { recursive: true, force: true });
