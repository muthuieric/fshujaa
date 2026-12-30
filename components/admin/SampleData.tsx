"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/useAction";

/** Adds the sample courses and items, or clears them away before real students join. */
const SampleData = ({ isComplete, isThere }: { isComplete: boolean; isThere: boolean }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();

  const add = () =>
    run(async () => {
      await axios.post("/api/admin/sample-data");
      toast.success("Sample data added");
      router.push("/admin/courses?status=live");
      router.refresh();
    });

  const remove = () => {
    if (!window.confirm("Remove the sample courses, learning path, group and messages? Changes you made to them are lost too. Courses that students have joined stay.")) return;
    return run(async () => {
      const { data } = await axios.delete("/api/admin/sample-data");
      toast.success(data.kept > 0 ? `Removed. Courses kept because students joined them: ${data.kept}` : "Sample data removed");
      router.refresh();
    });
  };

  return (
    <section className="note flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-2xl space-y-1">
        <h2 className="text-lg font-bold">Sample data</h2>
        <p>
          {isComplete
            ? "Five free courses, a learning path and a few examples on your own pages. Edit what you want to keep, and remove the rest."
            : "Fill the site with five free courses, a learning path and a few examples on your own pages. The courses go live straight away."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {!isComplete && <Button disabled={isBusy} onClick={add}>Add sample data</Button>}
        {isThere && <Button variant="outline" disabled={isBusy} onClick={remove}>Remove sample data</Button>}
      </div>
    </section>
  );
};

export default SampleData;
