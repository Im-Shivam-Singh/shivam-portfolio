"use client";

/**
 * Self-drawing signature loader (juliencalot-style).
 *
 * A full-screen black overlay. The handwritten "shivam" signature (real ink,
 * pixel-perfect) is revealed progressively along its traced stroke path via an
 * animated SVG mask — so it looks like the signature is drawing itself. A
 * 3-digit `000% → 100%` counter ticks up in sync. The i-dot pops in when the
 * stroke reaches it. Once complete, the overlay wipes away (clip-path) to
 * reveal the site. Once per session; skips reduced-motion.
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  SIGNATURE_SVG_PATH,
  SIGNATURE_SVG_VIEWBOX,
  SIGNATURE_SVG_DOT,
  SIGNATURE_DOT_FRACTION,
} from "@/lib/signature-path";

const STORAGE_KEY = "shivam-signature-seen";
const DURATION = 2200; // ms

function subscribeLoader(cb: () => void) {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function getLoaderSnapshot() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY) === "1") return false;
  } catch {
    /* ignore */
  }
  return true;
}
function getLoaderServerSnapshot() {
  return false;
}

const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export function SignatureLoader() {
  const shouldShow = useSyncExternalStore(
    subscribeLoader,
    getLoaderSnapshot,
    getLoaderServerSnapshot
  );
  const [progress, setProgress] = useState(0);
  const [fadedOut, setFadedOut] = useState(false);
  const visible = shouldShow && !fadedOut;

  useEffect(() => {
    document.body.style.overflow = visible ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION);
      setProgress(easeInOut(p) * 100);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  useEffect(() => {
    if (!visible || progress < 100) return;
    const t = setTimeout(() => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      setFadedOut(true);
      document.body.style.overflow = "";
    }, 500);
    return () => clearTimeout(t);
  }, [visible, progress]);

  const pathLength = progress / 100;
  const dotShown = progress >= SIGNATURE_DOT_FRACTION * 100;
  const counter = Math.floor(progress).toString().padStart(3, "0");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="sig-loader"
          initial={{ opacity: 1 }}
          exit={{
            clipPath: "inset(0 0 100% 0)",
            opacity: 0,
            transition: { duration: 0.7, ease: "easeInOut" },
          }}
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-black"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.10)_0%,transparent_60%)]" />

          <motion.svg
            viewBox={SIGNATURE_SVG_VIEWBOX}
            className="relative h-[58vh] max-h-[520px] w-auto drop-shadow-[0_0_22px_rgba(168,85,247,0.4)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <defs>
              <mask id="sig-reveal">
                {/* mask: black = hidden, white = visible */}
                <rect
                  width="100%"
                  height="100%"
                  fill="black"
                />
                {/* thick drawing stroke that reveals the signature as it draws */}
                <motion.path
                  d={SIGNATURE_SVG_PATH}
                  fill="none"
                  stroke="white"
                  strokeWidth={24}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ pathLength }}
                />
                {/* i-dot reveal */}
                <motion.circle
                  cx={SIGNATURE_SVG_DOT.cx}
                  cy={SIGNATURE_SVG_DOT.cy}
                  r={16}
                  fill={dotShown ? "white" : "black"}
                />
              </mask>
            </defs>

            {/* the real signature ink, revealed by the mask */}
            <image
              href="/shivam-signature.png"
              x="30"
              y="30"
              width="314"
              height="351"
              mask="url(#sig-reveal)"
              preserveAspectRatio="xMidYMid meet"
            />
          </motion.svg>

          {/* counter */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-10 font-mono text-sm tracking-[0.3em] text-white/50"
          >
            <span className="tabular-nums">{counter}</span>
            <span>%</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
