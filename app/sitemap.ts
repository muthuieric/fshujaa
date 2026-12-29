import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [courses, paths] = await Promise.all([
    db.course.findMany({ where: { isPublished: true }, select: { id: true, updatedAt: true }, take: 10_000 }),
    db.learningPath.findMany({ where: { isPublished: true }, select: { id: true, updatedAt: true }, take: 1_000 }),
  ]);
  return [
    ...["", "/coursescategory", "/paths", "/teach", "/contact", "/privacy", "/terms"].map((path) => ({ url: `${base}${path}` })),
    ...courses.map((course) => ({ url: `${base}/courses/${course.id}/overview`, lastModified: course.updatedAt })),
    ...paths.map((path) => ({ url: `${base}/paths/${path.id}`, lastModified: path.updatedAt })),
  ];
}
