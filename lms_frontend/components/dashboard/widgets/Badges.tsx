import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function Badges() {
  return (
    <SectionCard title="Badges">
      <p className="text-muted">View your learning achievements.</p>
      <Link href="/certificates" className="mt-3 inline-block underline">View certificates</Link>
    </SectionCard>
  );
}