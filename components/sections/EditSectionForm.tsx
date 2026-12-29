"use client";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MuxData, Resource, Section } from "@prisma/client";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, Trash } from "lucide-react";
import { extractYouTubeId } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import RichEditor from "@/components/custom/RichEditor";
import VideoUpload from "@/components/sections/VideoUpload";
import { Switch } from "@/components/ui/switch";
import ResourceForm from "@/components/sections/ResourceForm";
import Delete from "@/components/custom/Delete";
import PublishButton from "@/components/custom/PublishButton";
import { errorMessage } from "@/lib/errorMessage";

const formSchema = z.object({
  title: z.string().min(2, {
    message: "Title is required and must be at least 2 characters long",
  }),
  description: z.string().optional(),
  titleSw: z.string().optional(),
  descriptionSw: z.string().optional(),
  practiceCode: z.string().max(20_000).optional(),
  transcript: z.string().max(100_000).optional(),
  youtubeUrl: z.string().optional(), 
  isFree: z.boolean().optional(),
});

interface EditSectionFormProps {
  section: Section & { resources: Resource[]; muxData?: MuxData | null };
  courseId: string;
  isCompleted: boolean;
}

const EditSectionForm = ({
  section,
  courseId,
  isCompleted,
}: EditSectionFormProps) => {
  const router = useRouter();

  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: section.title,
      description: section.description || "",
      titleSw: section.titleSw || "",
      descriptionSw: section.descriptionSw || "",
      practiceCode: section.practiceCode || "",
      transcript: section.transcript || "",
      youtubeUrl: section.youtubeUrl || "", 
      isFree: section.isFree,
    },
  });

  const { isValid, isSubmitting } = form.formState;

  // 2. Define a submit handler.
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.post(
        `/api/courses/${courseId}/sections/${section.id}`,
        values
      );
      toast.success("Section Updated");
      router.refresh();
    } catch (err) {
      console.log("Failed to update the section", err);
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between mb-7">
        <Link href={`/instructor/courses/${courseId}/sections`}>
          <Button variant="outline" className="text-sm font-medium">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to curriculum
          </Button>
        </Link>

        <div className="flex gap-5 items-start">
          <PublishButton
            disabled={!isCompleted}
            courseId={courseId}
            sectionId={section.id}
            isPublished={section.isPublished}
            page="Section"
          />
          <Delete item="section" courseId={courseId} sectionId={section.id} />
        </div>
      </div>

      <h1 className="text-xl font-bold">Section Details</h1>
      <p className="text-sm font-medium mt-2">
      Fill out this section with clear explanations, an engaging video, and helpful resources to 
      give your students the best possible learning experience.
      </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-5">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Title <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ex:  Mastering AI Basics"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Description <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <RichEditor
                    placeholder="What is this section about?"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium">Video</p>
            <VideoUpload courseId={courseId} sectionId={section.id} playbackId={section.muxData?.playbackId} />
          </div>

          <FormField
            control={form.control}
            name="isFree"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>Free preview</FormLabel>
                  <FormDescription>
                    Students can open this lesson before buying the course
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />

 
{section.youtubeUrl && (
  <div className="my-5">
    <div className="aspect-video max-w-[800px]">
      <iframe
        width="100%"
        height="100%"
        src={`https://www.youtube.com/embed/${extractYouTubeId(section.youtubeUrl)}`}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  </div>
)}

<FormField
  control={form.control}
  name="youtubeUrl"
  render={({ field }) => (
    <FormItem>
      <FormLabel>YouTube Video URL</FormLabel>
      <FormControl>
        <Input
          placeholder="Paste YouTube URL here (optional)"
          {...field}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>



          <FormField
            control={form.control}
            name="transcript"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Video transcript (optional)</FormLabel>
                <FormDescription>What&apos;s said in the video. It helps students who can&apos;t hear it, or can&apos;t afford the data.</FormDescription>
                <FormControl><textarea rows={6} className="w-full border rounded-md px-3 py-2 text-sm" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="practiceCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Code practice (optional)</FormLabel>
                <FormDescription>
                  Students get an editor that starts with this code, and see the result when they press Run. Use HTML, with CSS in a style tag and JavaScript in a script tag.
                </FormDescription>
                <FormControl>
                  <textarea rows={8} spellCheck={false} placeholder={"<h1>Hello, Kenya!</h1>\n<style>\n  h1 { color: green; }\n</style>"} className="w-full border rounded-md px-3 py-2 font-mono text-sm" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="border rounded-lg p-4 space-y-5">
            <div>
              <p className="font-semibold">Kiswahili version (optional)</p>
              <p className="text-sm text-muted-foreground">
                Students who choose Kiswahili see this instead. Leave it empty to show the English lesson.
              </p>
            </div>
            <FormField
              control={form.control}
              name="titleSw"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title in Kiswahili</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="descriptionSw"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lesson in Kiswahili</FormLabel>
                  <FormControl><RichEditor placeholder="Somo hili linahusu nini?" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex gap-5">
            <Link href={`/instructor/courses/${courseId}/sections`}>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save"
              )}
            </Button>
          </div>
        </form>
      </Form>

      <ResourceForm section={section} courseId={courseId} />
    </>
  );
};

export default EditSectionForm;
