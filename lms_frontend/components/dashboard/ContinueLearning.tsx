import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function ContinueLearning() {
  return (
    <SectionCard title="Continue learning">
      <p className="text-muted">Open your learning page to find your courses.</p>
      <Link href="/my-learning" className="mt-3 inline-block underline">My learning</Link>
    </SectionCard>
  );
}