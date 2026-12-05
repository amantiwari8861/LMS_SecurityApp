import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function TrendingJobs() {
  return (
    <SectionCard title="Trending jobs">
      <p className="text-muted">Job rankings are currently unavailable.</p>
      <Link href="/jobs" className="mt-3 inline-block underline">View jobs</Link>
    </SectionCard>
  );
}