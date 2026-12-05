"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";

const slides = [
  { title: "Explore the course catalog", href: "/courses", action: "Browse courses" },
  { title: "Your learning in one place", href: "/my-learning", action: "Open My Learning" },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return (
    <section aria-label="Featured learning" className="rounded-xl border border-border bg-surface p-6">
      <div aria-live="polite"><h2 className="mb-3 text-2xl font-bold">{slide.title}</h2>
        <Link className="underline" href={slide.href}>{slide.action}</Link></div>
      <Button className="mt-5" onClick={() => setIndex((index + 1) % slides.length)}>Next highlight</Button>
    </section>
  );
}