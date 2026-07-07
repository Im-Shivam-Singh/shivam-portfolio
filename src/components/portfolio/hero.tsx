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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/lib/portfolio-data";
import { GlitchText } from "@/components/portfolio/glitch-text";
import { MatrixRain } from "@/components/portfolio/matrix-rain";
import { NeuralNetwork } from "@/components/portfolio/neural-network";
import { InteractiveTerminal } from "@/components/portfolio/interactive-terminal";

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

export function Hero() {
  const typed = useTypewriter(profile.roles);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pt-28 pb-16"
    >
      {/* Matrix rain backdrop (subtle) */}
      <MatrixRain opacity={0.14} />
      {/* AI neural network layer (nodes + synaptic data pulses) */}
      <NeuralNetwork opacity={0.7} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#060912]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-10">
        {/* LEFT: identity */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          {/* Status badges */}
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mb-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-400" />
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
            <GlitchText>{profile.name}</GlitchText>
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
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              <span>Also try</span>
              <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: interactive terminal */}
        <div className="relative flex justify-center lg:justify-end">
          <InteractiveTerminal />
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
