"use client";

/**
 * Glitch text effect — the text flickers with RGB-split chromatic aberration
 * + occasional slice displacement, like a corrupt digital signal. Very
 * "software engineer / cyberpunk". Pauses flicker cycles; accessible (the
 * text itself remains readable).
 */

import { useEffect, useState } from "react";

export function GlitchText({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  const [glitching, setGlitching] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const next = 2600 + Math.random() * 3600;
      timeout = setTimeout(() => {
        setGlitching(true);
        setTimeout(() => setGlitching(false), 380 + Math.random() * 260);
        schedule();
      }, next);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, []);

  return (
    <span className={`relative inline-block ${className}`}>
      {/* base */}
      <span className="relative z-10">{children}</span>
      {glitching && (
        <>
          <span
            aria-hidden
            className="absolute inset-0 z-20 text-fuchsia-400 mix-blend-screen"
            style={{
              clipPath:
                "polygon(0 0, 100% 0, 100% 33%, 0 33%)",
              transform: "translate(-2px, -1px)",
              opacity: 0.85,
            }}
          >
            {children}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 z-20 text-violet-400 mix-blend-screen"
            style={{
              clipPath: "polygon(0 66%, 100% 66%, 100% 100%, 0 100%)",
              transform: "translate(2px, 1px)",
              opacity: 0.85,
            }}
          >
            {children}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 z-20 animate-pulse text-white/30"
            style={{
              clipPath:
                "polygon(0 44%, 100% 44%, 100% 56%, 0 56%)",
              transform: "translateX(3px)",
            }}
          >
            {children}
          </span>
        </>
      )}
    </span>
  );
}
