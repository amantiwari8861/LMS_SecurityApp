import { Suspense } from "react";
import CourseCard from "@/components/ui/CourseCard";
import { getCourses } from "@/services/course.service";

async function Catalog() {
  const courses = await getCourses();
  return courses.length ? <div className="grid gap-4 md:grid-cols-2">{courses.map(course => <CourseCard key={course.id} course={course} />)}</div> : <p>No courses available.</p>;
}

export default function CoursesPage() {
  return <><h1 className="mb-4 text-2xl font-semibold">Courses</h1>
    <Suspense fallback={<p>Loading courses…</p>}><Catalog /></Suspense></>;
}