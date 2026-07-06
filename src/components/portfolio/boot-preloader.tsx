"use client";

/**
 * Linux boot preloader.
 *
 * A full-screen terminal that streams realistic systemd-style boot messages
 * (`[ OK ] Started …`), fills a progress bar, auto-runs a `login`, then fades
 * out to reveal the site. Shown once per browser session (sessionStorage).
 *
 * Respects prefers-reduced-motion (skips entirely).
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Line = { text: string; ok?: boolean };

const BOOT_LINES: Line[] = [
  { text: "Booting ShivamOS 16.1.3 (portfolio.service)..." },
  { text: "Started Mount Virtual Filesystems", ok: true },
  { text: "Started React 19 Rendering Engine", ok: true },
  { text: "Reached target Networking", ok: true },
  { text: "Started Next.js App Router", ok: true },
  { text: "Started Three.js WebGL Pipeline", ok: true },
  { text: "Started Framer Motion Animator", ok: true },
  { text: "Mounted /projects  /testimonials  /about  /contact", ok: true },
  { text: "Started Contact API (Prisma + SQLite)", ok: true },
  { text: "Started Signature Energy Beam", ok: true },
  { text: "Started Command Palette (⌘K)", ok: true },
  { text: "Reached target Multi-User System", ok: true },
  { text: "System ready — welcome back", ok: true },
];

const STORAGE_KEY = "shivam-boot-seen";

function subscribeBoot(cb: () => void) {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

function getBootSnapshot() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY) === "1") return false;
  } catch {
    /* ignore */
  }
  return true;
}

function getBootServerSnapshot() {
  return false;
}

export function BootPreloader() {
  // SSR-safe: false on server + during hydration, real value after mount.
  const shouldShow = useSyncExternalStore(
    subscribeBoot,
    getBootSnapshot,
    getBootServerSnapshot
  );
  const [fadedOut, setFadedOut] = useState(false);
  const [shown, setShown] = useState(0);
  const [progress, setProgress] = useState(0);
  const [loginDone, setLoginDone] = useState(false);

  const visible = shouldShow && !fadedOut;

  // Lock body scroll while the boot screen is visible.
  useEffect(() => {
    if (visible) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  // Stream boot lines (setState inside setTimeout callback — allowed).
  useEffect(() => {
    if (!visible || shown >= BOOT_LINES.length) return;
    const delay = shown === 0 ? 240 : 150 + Math.random() * 120;
    const t = setTimeout(() => setShown((s) => s + 1), delay);
    return () => clearTimeout(t);
  }, [visible, shown]);

  // Drive the progress bar in sync with lines.
  useEffect(() => {
    if (!visible) return;
    const target = (shown / BOOT_LINES.length) * 100;
    const t = setTimeout(() => setProgress(target), 60);
    return () => clearTimeout(t);
  }, [visible, shown]);

  // Auto-login once all lines are shown.
  useEffect(() => {
    if (!visible || shown < BOOT_LINES.length) return;
    const t = setTimeout(() => setLoginDone(true), 650);
    return () => clearTimeout(t);
  }, [visible, shown]);

  // Fade out shortly after login.
  useEffect(() => {
    if (!loginDone) return;
    const t = setTimeout(() => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      setFadedOut(true);
      document.body.style.overflow = "";
    }, 700);
    return () => clearTimeout(t);
  }, [loginDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="boot"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a0612] p-4"
        >
          {/* ambient glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.12)_0%,transparent_60%)]" />

          {/* terminal window */}
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative w-full max-w-xl overflow-hidden rounded-xl border border-fuchsia-300/15 bg-[#0c0817]/95 shadow-2xl backdrop-blur"
          >
            {/* title bar */}
            <div className="flex items-center gap-2 border-b border-white/8 bg-white/[0.03] px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 font-mono text-xs text-muted-foreground">
                shivam@portfolio:~ — boot
              </span>
            </div>

            {/* boot log */}
            <div className="h-[280px] overflow-hidden p-4 font-mono text-[12.5px] leading-relaxed sm:text-[13px]">
              {BOOT_LINES.slice(0, shown).map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-start gap-2"
                >
                  {line.ok !== undefined && (
                    <span
                      className={
                        line.ok
                          ? "shrink-0 font-semibold text-emerald-400"
                          : "shrink-0 font-semibold text-red-400"
                      }
                    >
                      [{line.ok ? "  OK  " : "FAILED"}]
                    </span>
                  )}
                  <span className="text-foreground/85">{line.text}</span>
                </motion.div>
              ))}

              {/* login line */}
              {shown >= BOOT_LINES.length && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2 text-foreground/85"
                >
                  <span className="text-fuchsia-300">login:</span> shivam
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: loginDone ? 1 : 0 }}
                    className="ml-2 text-emerald-400"
                  >
                    ✓ authenticated
                  </motion.span>
                </motion.div>
              )}

              {/* blinking cursor */}
              <span className="mt-1 inline-block h-3.5 w-2 animate-pulse bg-fuchsia-400 align-middle" />
            </div>

            {/* progress bar */}
            <div className="border-t border-white/8 px-4 py-3">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>Starting portfolio</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-violet-500"
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut", duration: 0.3 }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
