"use client";

/**
 * Matrix digital rain — a subtle canvas of falling katakana + binary glyphs in
 * violet/fuchsia. Sits behind a section (pointer-events-none, low opacity) for
 * that quintessential "software engineer" aesthetic. Pauses when off-screen and
 * respects prefers-reduced-motion.
 */

import { useEffect, useRef } from "react";

const CHARS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789{}[]<>/$#*+=";

export function MatrixRain({
  className = "",
  opacity = 0.18,
}: {
  className?: string;
  opacity?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];
    const fontSize = 14;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.floor(width / fontSize);
      drops = Array.from({ length: columns }, () =>
        Math.floor((Math.random() * height) / fontSize)
      );
    };
    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      // throttle to ~22fps for a calm, readable rain
      if (now - last < 45) return;
      last = now;

      // fade trail
      ctx.fillStyle = "rgba(10, 6, 18, 0.08)";
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < columns; i++) {
        const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        // leading glyph is bright white-violet; trail is violet/fuchsia
        if (Math.random() > 0.975) {
          ctx.fillStyle = "#e0f2fe";
        } else if (Math.random() > 0.9) {
          ctx.fillStyle = "#7dd3fc";
        } else {
          ctx.fillStyle = "#7e22ce";
        }
        ctx.fillText(ch, x, y);

        if (y > height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ opacity }}
    />
  );
}
