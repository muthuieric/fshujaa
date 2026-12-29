"use client";
import { useT } from "@/lib/i18n/client";
import { useEffect, useState } from "react";
import axios from "axios";

export default function CourseDiscussions({ courseId, sectionId }: { courseId: string; sectionId?: string }) {
  const t = useT();
  const [posts, setPosts] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});

  const load = async () => {
    const qs = new URLSearchParams({ courseId });
    if (sectionId) qs.set("sectionId", sectionId);
    const res = await axios.get(`/api/discussions?${qs.toString()}`);
    setPosts(res.data || []);
  };

  useEffect(() => { load(); }, [courseId, sectionId]);

  const createPost = async () => {
    if (!body.trim()) return;
    await axios.post("/api/discussions", { courseId, sectionId, title, body });
    setTitle("");
    setBody("");
    await load();
  };

  const sendReply = async (parentId: string) => {
    const text = reply[parentId];
    if (!text?.trim()) return;
    await axios.post("/api/discussions", { courseId, sectionId, parentId, body: text });
    setReply((p) => ({ ...p, [parentId]: "" }));
    await load();
  };

  return (
    <div className="space-y-4 border rounded-lg p-4">
      <h3 className="font-semibold">{t("Discussions & Q&A")}</h3>
      <div className="space-y-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("Question title (optional)")} className="w-full border rounded p-2 text-sm" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={t("Ask a question or start a discussion...")} rows={3} className="w-full border rounded p-2 text-sm" />
        <button onClick={createPost} className="bg-shujaa text-white px-3 py-2 rounded text-sm">{t("Post")}</button>
      </div>
      <div className="space-y-3">
        {posts.length === 0 && <p className="text-sm text-muted-foreground">{t("No discussions yet.")}</p>}
        {posts.map((p) => (
          <div key={p.id} className="border rounded p-3 space-y-2">
            {p.title && <div className="font-medium">{p.title}</div>}
            <div className="text-sm whitespace-pre-wrap">{p.body}</div>
            <div className="pl-3 space-y-2 border-l">
              {(p.replies || []).map((r: any) => (
                <div key={r.id} className="text-sm bg-[#FFF8EB] p-2 rounded whitespace-pre-wrap">{r.body}</div>
              ))}
              <div className="flex gap-2">
                <input value={reply[p.id] || ""} onChange={(e) => setReply((prev) => ({ ...prev, [p.id]: e.target.value }))} placeholder={t("Reply...")} className="flex-1 border rounded p-2 text-sm" />
                <button onClick={() => sendReply(p.id)} className="px-3 py-2 border rounded text-sm">{t("Reply")}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
