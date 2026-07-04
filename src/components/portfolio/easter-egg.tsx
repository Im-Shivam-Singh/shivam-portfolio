"use client";

/**
 * Konami-code easter egg (↑↑↓↓←→←→ B A).
 *
 * Triggers a brief teal confetti burst + a CRT scanline overlay that fades in
 * and out, plus a toast. Self-contained, no dependencies. Auto-dismisses.
 */

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const COLORS = ["#2dd4bf", "#06b6d4", "#67e8f9", "#5eead4", "#14b8a6"];

export function EasterEgg() {
  const [active, setActive] = useState(false);
  const idx = useRef(0);

  const burst = () => {
    const layer = document.createElement("div");
    layer.style.cssText =
      "position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;";
    document.body.appendChild(layer);
    const N = 90;
    for (let i = 0; i < N; i++) {
      const p = document.createElement("span");
      const size = 6 + Math.random() * 7;
      const left = 40 + Math.random() * 20;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const drift = (Math.random() - 0.5) * 40;
      const dur = 1800 + Math.random() * 1400;
      const delay = Math.random() * 400;
      p.style.cssText = `position:absolute;top:50%;left:${left}%;width:${size}px;height:${size}px;border-radius:2px;background:${color};opacity:0;transform:translateY(0);will-change:transform,opacity;`;
      layer.appendChild(p);
      p.animate(
        [
          { opacity: 1, transform: "translate(0,0) rotate(0deg)" },
          {
            opacity: 0,
            transform: `translate(${drift}vw, ${60 + Math.random() * 30}vh) rotate(${Math.random() * 720}deg)`,
          },
        ],
        { duration: dur, delay, easing: "cubic-bezier(0.2,0.7,0.3,1)", fill: "forwards" }
      );
    }
    window.setTimeout(() => layer.remove(), 4000);
  };

  const trigger = () => {
    setActive(true);
    toast("🎮 Konami code unlocked!", {
      description: "You found the secret. Enjoy the show.",
    });
    burst();
    window.setTimeout(() => setActive(false), 5000);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key =
        e.key === "B" ? "b" : e.key === "A" ? "a" : e.key;
      if (key === SEQUENCE[idx.current]) {
        idx.current += 1;
        if (idx.current === SEQUENCE.length) {
          idx.current = 0;
          trigger();
        }
      } else {
        // reset, but allow restart if this key is the first
        idx.current = key === SEQUENCE[0] ? 1 : 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [trigger]);

  if (!active) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[200] animate-[fadeOut_5s_ease-in_forwards]"
      style={{
        background:
          "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(45,212,191,0.05) 3px, rgba(0,0,0,0) 4px)",
        mixBlendMode: "screen",
      }}
    />
  );
}
