"use client";

import { techStack } from "@/lib/portfolio-data";

export function TechMarquee() {
  // duplicate for seamless loop
  const items = [...techStack, ...techStack];

  return (
    <section className="relative border-y border-white/5 bg-[#0c0c0c]/60 py-10">
      <p className="mb-7 text-center text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
        Tools &amp; technologies I work with
      </p>
      <div className="marquee-pause relative flex overflow-hidden">
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#0a0a0a] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#0a0a0a] to-transparent" />

        <div className="animate-marquee flex shrink-0 items-center gap-4 pr-4">
          {items.map((tech, i) => (
            <div
              key={`${tech.name}-${i}`}
              className="group flex shrink-0 items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 transition-colors hover:border-primary/40"
            >
              <span
                className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                style={{ backgroundColor: tech.color }}
              />
              <span className="whitespace-nowrap text-sm font-medium text-foreground/90">
                {tech.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
