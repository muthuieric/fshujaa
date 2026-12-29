"use client";

import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import Pager from "@/components/custom/Pager";
import ReportButton from "@/components/discussions/ReportButton";
import { Badge } from "@/components/ui/badge";
import { useLanguage, useT } from "@/lib/i18n/client";
import { errorMessage } from "@/lib/errorMessage";

type Post = {
  id: string;
  title: string | null;
  body: string;
  createdAt: string;
  author: string | null;
  isInstructor: boolean;
  isMine: boolean;
  canRemove: boolean;
};
type Thread = Post & { replies: Post[] };

export default function CourseDiscussions({ courseId, sectionId }: { courseId: string; sectionId?: string }) {
  const t = useT();
  const language = useLanguage();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [view, setView] = useState({ sort: "newest", q: "", page: 1 });
  const [pages, setPages] = useState(1);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const { data } = await axios.get("/api/discussions", { params: { courseId, sectionId, ...view } });
    setThreads(data.posts);
    setPages(data.pages);
  }, [courseId, sectionId, view]);

  useEffect(() => {
    load().catch((err) => console.log("Failed to load discussions", err));
  }, [load]);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      console.log("Discussion action failed", err);
      toast.error(t(errorMessage(err)));
      return false;
    }
  };

  const createPost = async () => {
    if (body.trim() && (await run(() => axios.post("/api/discussions", { courseId, sectionId, title, body })))) {
      setTitle("");
      setBody("");
    }
  };

  const sendReply = async (parentId: string) => {
    const text = reply[parentId];
    if (text?.trim() && (await run(() => axios.post("/api/discussions", { courseId, sectionId, parentId, body: text })))) {
      setReply((current) => ({ ...current, [parentId]: "" }));
    }
  };

  const remove = (id: string) => {
    if (window.confirm(t("Remove this post and its replies?"))) run(() => axios.delete(`/api/discussions/${id}`));
  };

  const details = (post: Post) => (
    <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <span className="font-semibold text-foreground">{post.isMine ? t("You") : post.author || t("Former student")}</span>
      {post.isInstructor && <Badge variant="outline">{t("Instructor")}</Badge>}
      <time dateTime={post.createdAt}>
        {new Date(post.createdAt).toLocaleDateString(language === "sw" ? "sw-KE" : "en-KE", { dateStyle: "medium" })}
      </time>
    </p>
  );

  const actions = (post: Post) => (
    <div className="flex flex-wrap gap-3">
      {post.canRemove && (
        <button type="button" onClick={() => remove(post.id)} className="text-xs text-muted-foreground underline">{t("Remove")}</button>
      )}
      {!post.isMine && <ReportButton target={{ discussionId: post.id }} />}
    </div>
  );

  return (
    <div className="space-y-4 border rounded-lg p-4">
      <h3 className="font-semibold">{t("Discussions & Q&A")}</h3>
      <div className="space-y-2">
        <input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder={t("Question title (optional)")} aria-label={t("Question title (optional)")} className="w-full border rounded p-2 text-sm" />
        <textarea value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} placeholder={t("Ask a question or start a discussion...")} aria-label={t("Ask a question or start a discussion...")} rows={3} className="w-full border rounded p-2 text-sm" />
        <button onClick={createPost} className="bg-shujaa text-black px-3 py-2 rounded text-sm">{t("Post")}</button>
      </div>
      <form
        className="flex flex-wrap items-end gap-3 text-sm"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setView({ sort: String(form.get("sort")), q: String(form.get("q")).trim(), page: 1 });
        }}
      >
        <label className="space-y-1 grow max-w-xs">
          <span className="block font-medium">{t("Search discussions")}</span>
          <input type="search" name="q" maxLength={100} className="w-full border rounded px-3 h-10" />
        </label>
        <label className="space-y-1">
          <span className="block font-medium">{t("Show")}</span>
          <select name="sort" className="border rounded px-3 h-10 bg-white">
            <option value="newest">{t("Newest")}</option>
            <option value="oldest">{t("Oldest")}</option>
            <option value="unanswered">{t("Unanswered")}</option>
          </select>
        </label>
        <button className="border rounded px-3 h-10">{t("Show")}</button>
      </form>
      <div className="space-y-3">
        {threads.length === 0 && <p className="text-sm text-muted-foreground">{t(view.q || view.sort === "unanswered" ? "Nothing found." : "No discussions yet.")}</p>}
        {threads.map((thread) => (
          <div key={thread.id} className="border rounded p-3 space-y-2">
            {details(thread)}
            {thread.title && <div className="font-medium">{thread.title}</div>}
            <div className="text-sm whitespace-pre-wrap">{thread.body}</div>
            {actions(thread)}
            <div className="pl-3 space-y-2 border-l">
              {thread.replies.map((item) => (
                <div key={item.id} className="text-sm bg-[#FFF8EB] p-2 rounded space-y-1">
                  {details(item)}
                  <p className="whitespace-pre-wrap">{item.body}</p>
                  {actions(item)}
                </div>
              ))}
              <div className="flex gap-2">
                <input value={reply[thread.id] || ""} maxLength={5000} onChange={(e) => setReply((current) => ({ ...current, [thread.id]: e.target.value }))} placeholder={t("Reply...")} aria-label={t("Reply...")} className="flex-1 min-w-0 border rounded p-2 text-sm" />
                <button onClick={() => sendReply(thread.id)} className="px-3 py-2 border rounded text-sm">{t("Reply")}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Pager page={view.page} pages={pages} onChange={(page) => setView((current) => ({ ...current, page }))} />
    </div>
  );
}
