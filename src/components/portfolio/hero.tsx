"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Mail, Github, Linkedin, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/lib/portfolio-data";

function useTypewriter(words: string[], typingMs = 90, deletingMs = 45, holdMs = 1600) {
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
      // word fully typed — pause, then switch to deleting
      delay = holdMs;
      nextDeleting = true;
    } else if (isDeleting && count === 0) {
      // word fully deleted — advance to next word and start typing
      delay = typingMs;
      nextDeleting = false;
      nextIndex = (index + 1) % words.length;
    } else {
      // continue typing / deleting one character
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
      className="relative flex min-h-screen items-center justify-center px-4 pt-24 pb-16"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        {/* Avatar */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative mb-8"
        >
          <div className="absolute -inset-3 rounded-full bg-fuchsia-500/25 blur-2xl" />
          <div className="animate-float relative grid h-32 w-32 place-items-center rounded-full border border-fuchsia-300/20 bg-gradient-to-br from-violet-500/30 via-card to-fuchsia-500/20 violet-glow sm:h-40 sm:w-40">
            {/* Monogram */}
            <span className="bg-gradient-to-br from-fuchsia-200 to-violet-300 bg-clip-text font-mono text-5xl font-bold text-transparent sm:text-6xl">
              SS
            </span>
            {/* online dot */}
            <span className="absolute bottom-3 right-3 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-[#0a0612] bg-fuchsia-400" />
            </span>
          </div>
        </motion.div>

        {/* Eyebrow */}
        <motion.p
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="mb-3 text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground"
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
          className="mt-6 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg"
        >
          {profile.tagline}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.46, duration: 0.5 }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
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

        {/* Socials */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.54, duration: 0.5 }}
          className="mt-8 flex items-center gap-3"
        >
          {[
            { href: profile.socials.github, icon: Github, label: "GitHub" },
            { href: profile.socials.linkedin, icon: Linkedin, label: "LinkedIn" },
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
        </motion.div>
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
