import Link from "next/link";
import SectionCard from "@/components/ui/SectionCard";

export default function Playlist() {
  return (
    <SectionCard title="Playlists">
      <p className="text-muted">Open your learning collections.</p>
      <Link href="/playlists" className="mt-3 inline-block underline">View playlists</Link>
    </SectionCard>
  );
}