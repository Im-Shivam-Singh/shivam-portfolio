"use client";

/**
 * Custom magnetic spotlight cursor.
 *
 * A teal radial glow follows the pointer with spring smoothing. On hover over
 * interactive elements (links, buttons, [data-cursor]) it grows and brightens.
 * Hidden on touch devices and when prefers-reduced-motion is set.
 *
 * pointer-events-none so it never blocks clicks. Sits at a high z-index.
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

function subscribeCursor(cb: () => void) {
  const mm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pm = window.matchMedia("(pointer: coarse)");
  const handler = () => cb();
  mm.addEventListener("change", handler);
  pm.addEventListener("change", handler);
  return () => {
    mm.removeEventListener("change", handler);
    pm.removeEventListener("change", handler);
  };
}
function getCursorSnapshot() {
  const mm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pm = window.matchMedia("(pointer: coarse)");
  return !mm.matches && !pm.matches;
}
function getCursorServerSnapshot() {
  return false;
}

export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribeCursor,
    getCursorSnapshot,
    getCursorServerSnapshot
  );

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { damping: 28, stiffness: 350, mass: 0.4 });
  const sy = useSpring(y, { damping: 28, stiffness: 350, mass: 0.4 });

  const [hovering, setHovering] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      const interactive = !!t?.closest(
        'a, button, [role="button"], input, textarea, select, label, [data-cursor]'
      );
      setHovering(interactive);
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = hovering ? 56 : 24;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden md:block"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="rounded-full"
        style={{
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          background:
            "radial-gradient(circle, rgba(232,121,249,0.55) 0%, rgba(168,85,247,0.2) 45%, transparent 70%)",
          mixBlendMode: "screen",
        }}
        animate={{ scale: down ? 0.8 : 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      />
      {/* crisp center dot */}
      <div
        className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-300"
        style={{ opacity: hovering ? 0 : 0.9 }}
      />
    </motion.div>
  );
}
