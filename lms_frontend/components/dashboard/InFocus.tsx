import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function InFocus() {
  return (
    <SectionCard title="In focus">
      <p className="text-muted">Find a subject to study next.</p>
      <Link href="/courses" className="mt-3 inline-block underline">Explore the catalog</Link>
    </SectionCard>
  );
}