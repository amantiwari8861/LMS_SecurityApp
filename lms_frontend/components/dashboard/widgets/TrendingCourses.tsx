import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function TrendingCourses() {
  return (
    <SectionCard title="Trending courses">
      <p className="text-muted">Explore available courses in the catalog.</p>
      <Link href="/courses" className="mt-3 inline-block underline">Browse courses</Link>
    </SectionCard>
  );
}