import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCourse } from "@/services/course.service";

type Props = { params: Promise<{ courseId: string }> };

async function CourseDetails({ params }: Props) {
  const course = await getCourse((await params).courseId);
  if (!course) notFound();
  return <article><h1 className="text-2xl font-semibold">{course.title}</h1><p className="mt-4">{course.description}</p></article>;
}

export default function CoursePage(props: Props) {
  return <Suspense fallback={<p>Loading course…</p>}><CourseDetails {...props} /></Suspense>;
}