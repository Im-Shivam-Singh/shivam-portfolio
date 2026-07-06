"use client";

/**
 * Scroll progress indicators:
 *  - A thin teal bar pinned to the top, scaleX = scroll progress.
 *  - A right-side vertical dot rail (desktop only) marking each section;
 *    the active dot lights up. Click to smooth-scroll.
 */

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { paletteSections } from "@/lib/portfolio-data";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const [active, setActive] = useState("#home");

  useEffect(() => {
    const sections = paletteSections
      .map((s) => document.querySelector(s.href))
      .filter(Boolean) as Element[];
    if (sections.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const id = "#" + (visible.target as HTMLElement).id;
          setActive(id);
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const onClick = (href: string) => {
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* Top progress bar */}
      <motion.div
        aria-hidden
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-violet-500 via-fuchsia-400 to-violet-500"
      />

      {/* Side dot rail (desktop) */}
      <div
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex"
        aria-hidden
      >
        {paletteSections.map((s) => {
          const isActive = active === s.href;
          return (
            <button
              key={s.href}
              onClick={() => onClick(s.href)}
              className="group relative grid place-items-center"
              aria-label={`Go to ${s.label}`}
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-2.5 w-2.5 bg-fuchsia-400 shadow-[0_0_10px_rgba(232,121,249,0.8)]"
                    : "h-2 w-2 bg-muted-foreground/40 group-hover:bg-fuchsia-400/70"
                }`}
              />
              <span className="pointer-events-none absolute right-6 whitespace-nowrap rounded-md border border-white/10 bg-card/90 px-2 py-1 text-xs text-foreground opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100">
                {s.label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
