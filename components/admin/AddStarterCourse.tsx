"use client";

import axios from "axios";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/useAction";

const AddStarterCourse = ({ title, details }: { title: string; details: string }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();

  const add = () =>
    run(async () => {
      const { data } = await axios.post("/api/admin/starter-course");
      toast.success(data.hasPicture ? "The course is live" : "The course is live, but its picture couldn't be saved. Check the file storage.", { duration: data.hasPicture ? 4000 : 10_000 });
      router.push("/admin/courses?status=live");
      router.refresh();
    });

  return (
    <section className="note flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-2xl space-y-1">
        <h2 className="text-lg font-bold">Ready-made course: {title}</h2>
        <p>{details}</p>
      </div>
      <Button disabled={isBusy} onClick={add}>{isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add and publish</Button>
    </section>
  );
};

export default AddStarterCourse;
