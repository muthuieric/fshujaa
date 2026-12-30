"use client";

import { Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { toPreview } from "@/lib/practice";

/**
 * An HTML, CSS and JavaScript editor with a preview. The code runs in a sandbox without access to
 * the student's account, and only when they press Run, so a mistake can't lock them out of the lesson.
 */
const CodePractice = ({ sectionId, starter }: { sectionId: string; starter: string }) => {
  const t = useT();
  const editor = useRef<HTMLTextAreaElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [preview, setPreview] = useState({ run: 0, code: "" });
  const [messages, setMessages] = useState<{ kind: string; text: string }[]>([]);
  const storageKey = `practice:${sectionId}`;

  const saveDraft = (code: string | null) => {
    try {
      if (code === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, code);
    } catch {
      // Private browsing or a full device: the editor still works
    }
  };

  useEffect(() => {
    try {
      const draft = localStorage.getItem(storageKey);
      if (draft !== null && editor.current) editor.current.value = draft;
    } catch {
      // Nothing saved that we can read
    }
  }, [storageKey]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!frame.current || event.source !== frame.current.contentWindow || !event.data?.practice) return;
      const message = { kind: event.data.kind === "error" ? "error" : "log", text: String(event.data.text).slice(0, 2000) };
      setMessages((current) => [...current, message].slice(-50));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const run = () => {
    setMessages([]);
    setPreview((current) => ({ run: current.run + 1, code: editor.current?.value || "" }));
    // On a phone the result sits below the code
    requestAnimationFrame(() => frame.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };
  const reset = () => {
    if (!editor.current || !window.confirm(t("Replace your code with the original?"))) return;
    editor.current.value = starter;
    saveDraft(null);
    run();
  };

  return (
    <section className="rounded-md border-2 border-foreground p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">{t("Practice")}</h2>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={reset}><RotateCcw className="h-4 w-4 mr-2" />{t("Start again")}</Button>
          <Button type="button" size="sm" onClick={run}><Play className="h-4 w-4 mr-2" />{t("Run")}</Button>
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <textarea
          ref={editor}
          defaultValue={starter}
          onChange={(e) => saveDraft(e.target.value)}
          aria-label={t("Your code")}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          maxLength={50_000}
          className="h-80 w-full rounded-md bg-paint-dark p-3 font-mono text-sm leading-6 text-gray-100"
        />
        {preview.run > 0 ? (
          <iframe
            key={preview.run}
            ref={frame}
            title={t("Preview")}
            sandbox="allow-scripts"
            srcDoc={toPreview(preview.code)}
            className="h-80 w-full rounded-md border bg-white"
          />
        ) : (
          <p className="flex h-80 items-center justify-center rounded-md border text-sm text-muted-foreground">{t("Press Run to see your page here.")}</p>
        )}
      </div>
      {messages.length > 0 && (
        <div role="log" aria-label={t("Messages")} className="max-h-40 overflow-y-auto rounded-md bg-gray-100 p-3 font-mono text-xs space-y-1">
          {messages.map((message, index) => (
            <p key={index} className={`whitespace-pre-wrap break-words ${message.kind === "error" ? "text-red-700" : ""}`}>{message.text}</p>
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("Your code is saved on this device only.")}</p>
    </section>
  );
};

export default CodePractice;
