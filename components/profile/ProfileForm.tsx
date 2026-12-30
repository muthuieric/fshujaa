"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

const ProfileForm = ({ initial, slug }: { initial: { headline: string; portfolioUrl: string; isPublic: boolean }; slug: string | null }) => {
  const t = useT();
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const { isBusy, run } = useAction();
  const set = (change: Partial<typeof values>) => setValues((current) => ({ ...current, ...change }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await run(() => axios.put("/api/profile", values))) {
      toast.success(t("Saved"));
      router.refresh();
    }
  };
  const copy = () =>
    navigator.clipboard.writeText(`${window.location.origin}/profile/${slug}`).then(() => toast.success(t("Link copied")), () => toast.error(t("Something went wrong!")));

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("What you do or want to do")}</span>
        <Input maxLength={120} placeholder={t("Junior web developer looking for an internship")} value={values.headline} onChange={(e) => set({ headline: e.target.value })} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Link to your work (optional)")}</span>
        <Input type="url" maxLength={500} placeholder="https://github.com/..." value={values.portfolioUrl} onChange={(e) => set({ portfolioUrl: e.target.value })} />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <Switch checked={values.isPublic} onCheckedChange={(isPublic) => set({ isPublic })} />
        <span>
          <span className="block font-medium">{t("Share my profile")}</span>
          <span className="block text-muted-foreground">
            {t("Anyone with the link can see your name, certificates and badges. If you're under 18, ask a parent or guardian first.")}
          </span>
        </span>
      </label>
      <Button type="submit" disabled={isBusy}>{t("Save")}</Button>
      {initial.isPublic && slug && (
        <p className="flex flex-wrap gap-4 border rounded-md p-4 text-sm">
          <Link href={`/profile/${slug}`} className="underline">{t("See my profile")}</Link>
          <button type="button" onClick={copy} className="underline">{t("Copy link")}</button>
        </p>
      )}
    </form>
  );
};

export default ProfileForm;
