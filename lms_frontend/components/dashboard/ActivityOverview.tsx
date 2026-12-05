import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function ActivityOverview() {
  return (
    <SectionCard title="Activity overview">
      <p className="text-muted">Review your learning progress.</p>
      <Link href="/my-learning" className="mt-3 inline-block underline">View my learning</Link>
    </SectionCard>
  );
}