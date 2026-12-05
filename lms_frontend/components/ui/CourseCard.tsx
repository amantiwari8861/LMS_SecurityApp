import Link from "next/link";
import type { Course } from "@/types/course";

export default function CourseCard({ course }: { course: Course }) {
  return <article className="rounded-lg border border-border bg-surface p-4">
    <h2><Link href={`/courses/${encodeURIComponent(course.slug)}`} className="font-semibold underline">{course.title}</Link></h2>
    <p className="mt-2 text-muted">{course.description}</p>
  </article>;
}