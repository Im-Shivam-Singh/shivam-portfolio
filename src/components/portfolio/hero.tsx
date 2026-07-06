"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Mail,
  Github,
  Linkedin,
  ChevronDown,
  MapPin,
  Briefcase,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile, techStack } from "@/lib/portfolio-data";

function useTypewriter(
  words: string[],
  typingMs = 90,
  deletingMs = 45,
  holdMs = 1600
) {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[index];
    let delay: number;
    let nextCount = count;
    let nextDeleting = isDeleting;
    let nextIndex = index;

    if (!isDeleting && count === currentWord.length) {
      delay = holdMs;
      nextDeleting = true;
    } else if (isDeleting && count === 0) {
      delay = typingMs;
      nextDeleting = false;
      nextIndex = (index + 1) % words.length;
    } else {
      delay = isDeleting ? deletingMs : typingMs;
      nextCount = count + (isDeleting ? -1 : 1);
    }

    const t = setTimeout(() => {
      setCount(nextCount);
      setIsDeleting(nextDeleting);
      setIndex(nextIndex);
    }, delay);
    return () => clearTimeout(t);
  }, [count, isDeleting, index, words, typingMs, deletingMs, holdMs]);

  return words[index].slice(0, count);
}

/** Animated terminal that types `whoami` + a JSON profile + `./connect`. */
function HeroTerminal() {
  const [step, setStep] = useState(0);
  // step 0: type `whoami`
  // step 1: show output
  // step 2: type `cat profile.json`
  // step 3: show json (typed)
  // step 4: type `./connect`

  const cmd1 = "whoami";
  const cmd2 = "cat profile.json";
  const cmd3 = "./connect";
  const jsonLines = [
    '{',
    '  "name": "Shivam Singh",',
    '  "role": "Full-Stack Developer",',
    '  "company": "Tata Communications",',
    '  "location": "India",',
    '  "experience": "5+ years",',
    '  "status": "available",',
    '  "stack": ["React","Node","AWS","Python"]',
    '}',
  ];

  const [typed1, setTyped1] = useState("");
  const [typed2, setTyped2] = useState("");
  const [typed3, setTyped3] = useState("");
  const [jsonShown, setJsonShown] = useState(0);

  // type cmd1
  useEffect(() => {
    if (step !== 0) return;
    if (typed1.length >= cmd1.length) {
      const t = setTimeout(() => setStep(1), 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTyped1(cmd1.slice(0, typed1.length + 1)), 70);
    return () => clearTimeout(t);
  }, [step, typed1]);

  // after output, type cmd2
  useEffect(() => {
    if (step !== 1) return;
    if (typed2.length >= cmd2.length) {
      const t = setTimeout(() => setStep(2), 450);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTyped2(cmd2.slice(0, typed2.length + 1)), 60);
    return () => clearTimeout(t);
  }, [step, typed2]);

  // reveal json lines
  useEffect(() => {
    if (step !== 2) return;
    if (jsonShown >= jsonLines.length) {
      const t = setTimeout(() => setStep(3), 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setJsonShown((n) => n + 1), 110);
    return () => clearTimeout(t);
  }, [step, jsonShown]);

  // type cmd3
  useEffect(() => {
    if (step !== 3) return;
    if (typed3.length >= cmd3.length) return;
    const t = setTimeout(() => setTyped3(cmd3.slice(0, typed3.length + 1)), 80);
    return () => clearTimeout(t);
  }, [step, typed3]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
      className="relative w-full max-w-md"
      style={{ perspective: 1000 }}
    >
      {/* glow behind */}
      <div className="absolute -inset-4 rounded-2xl bg-fuchsia-500/15 blur-2xl" />

      <div className="relative overflow-hidden rounded-xl border border-fuchsia-300/15 bg-[#0c0817]/90 shadow-2xl backdrop-blur-md">
        {/* title bar */}
        <div className="flex items-center gap-2 border-b border-white/8 bg-white/[0.03] px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-red-500/80" />
          <span className="h-3 w-3 rounded-full bg-amber-500/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
          <span className="ml-2 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Terminal className="h-3 w-3" />
            shivam@portfolio:~
          </span>
        </div>

        {/* terminal body */}
        <div className="min-h-[290px] p-4 font-mono text-[12.5px] leading-relaxed sm:text-[13px]">
          {/* cmd1 */}
          <div className="flex gap-2">
            <span className="text-fuchsia-400">$</span>
            <span className="text-foreground/90">{typed1}</span>
            {step === 0 && (
              <span className="inline-block h-3.5 w-2 animate-pulse bg-fuchsia-400 align-middle" />
            )}
          </div>
          {/* cmd1 output */}
          {step >= 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-3 text-violet-300"
            >
              shivam-singh
            </motion.div>
          )}
          {/* cmd2 */}
          {step >= 1 && (
            <div className="flex gap-2">
              <span className="text-fuchsia-400">$</span>
              <span className="text-foreground/90">{typed2}</span>
              {step === 1 && (
                <span className="inline-block h-3.5 w-2 animate-pulse bg-fuchsia-400 align-middle" />
              )}
            </div>
          )}
          {/* json output */}
          {step >= 2 &&
            jsonLines.slice(0, jsonShown).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="whitespace-pre text-emerald-300/90"
              >
                {line}
              </motion.div>
            ))}
          {/* cmd3 */}
          {step >= 3 && (
            <div className="mt-3 flex gap-2">
              <span className="text-fuchsia-400">$</span>
              <span className="text-foreground/90">{typed3}</span>
              <span className="inline-block h-3.5 w-2 animate-pulse bg-fuchsia-400 align-middle" />
            </div>
          )}
          {step >= 3 && typed3.length >= cmd3.length && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-1 text-emerald-400"
            >
              ✓ connection established — ready to build
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function Hero() {
  const typed = useTypewriter(profile.roles);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center px-4 pt-28 pb-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-10">
        {/* LEFT: identity */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative mb-6"
          >
            <div className="absolute -inset-3 rounded-full bg-fuchsia-500/25 blur-2xl" />
            <div className="animate-float relative grid h-28 w-28 place-items-center rounded-full border border-fuchsia-300/20 bg-gradient-to-br from-violet-500/30 via-card to-fuchsia-500/20 violet-glow sm:h-32 sm:w-32">
              <span className="bg-gradient-to-br from-fuchsia-200 to-violet-300 bg-clip-text font-mono text-4xl font-bold text-transparent sm:text-5xl">
                SS
              </span>
              <span className="absolute bottom-2.5 right-2.5 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-[#0a0612] bg-fuchsia-400" />
              </span>
            </div>
          </motion.div>

          {/* Status badges */}
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mb-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1 text-xs font-medium text-fuchsia-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-fuchsia-400" />
              </span>
              {profile.availability}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {profile.location}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
              <Briefcase className="h-3 w-3" />
              SDE @ Tata Comm.
            </span>
          </motion.div>

          {/* Eyebrow */}
          <motion.p
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mb-2 text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground"
          >
            Hi! I am
          </motion.p>

          {/* Name */}
          <motion.h1
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.22, duration: 0.5 }}
            className="text-4xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl"
          >
            {profile.name}
          </motion.h1>

          {/* Rotating role */}
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-3 h-9 sm:h-12"
          >
            <h2 className="text-2xl font-semibold sm:text-4xl">
              <span className="text-gradient">{typed}</span>
              <span className="ml-0.5 inline-block h-[1em] w-0.5 animate-pulse bg-primary align-middle" />
            </h2>
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.38, duration: 0.5 }}
            className="mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg"
          >
            {profile.tagline}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.46, duration: 0.5 }}
            className="mt-7 flex flex-col items-center gap-3 sm:flex-row lg:items-start"
          >
            <Button
              asChild
              size="lg"
              className="group gap-2 rounded-full bg-primary px-7 text-primary-foreground hover:bg-primary/90"
            >
              <a href="#projects">
                View My Work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2 rounded-full border-white/15 bg-white/5 px-7 text-foreground hover:bg-white/10 hover:text-white"
            >
              <a href="#contact">
                <Mail className="h-4 w-4" />
                Get in Touch
              </a>
            </Button>
          </motion.div>

          {/* Socials + tech mini-strip */}
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.54, duration: 0.5 }}
            className="mt-8 flex flex-col items-center gap-4 lg:items-start"
          >
            <div className="flex items-center gap-3">
              {[
                { href: profile.socials.github, icon: Github, label: "GitHub" },
                {
                  href: profile.socials.linkedin,
                  icon: Linkedin,
                  label: "LinkedIn",
                },
                { href: profile.socials.email, icon: Mail, label: "Email" },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-muted-foreground transition-all hover:-translate-y-1 hover:border-primary/40 hover:text-primary"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground lg:flex">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
              <span>Also try</span>
              <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: terminal */}
        <div className="flex justify-center lg:justify-end">
          <HeroTerminal />
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#projects"
        aria-label="Scroll down"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-muted-foreground sm:flex"
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce-down" />
      </a>
    </section>
  );
}
