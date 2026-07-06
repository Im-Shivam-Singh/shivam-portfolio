"use client";

/**
 * Interactive terminal for the hero. Accepts real commands:
 *   help, whoami, skills, projects, experience, social, contact, clear, ls
 * Plus a boot intro line. Arrow-up/down history. Very "software engineer".
 */

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";
import {
  profile,
  skillCategories,
  projects,
  experiences,
} from "@/lib/portfolio-data";

type Line = { type: "in" | "out" | "sys"; text: string };

const PROMPT = "shivam@portfolio:~$";

const HELP: Line[] = [
  { type: "sys", text: "Available commands:" },
  { type: "out", text: "  help        — show this list" },
  { type: "out", text: "  whoami      — quick intro" },
  { type: "out", text: "  skills      — tech I work with" },
  { type: "out", text: "  projects    — featured work" },
  { type: "out", text: "  experience  — work history" },
  { type: "out", text: "  social      — find me online" },
  { type: "out", text: "  contact     — reach out" },
  { type: "out", text: "  clear       — clear the screen" },
];

function run(cmd: string): Line[] {
  const c = cmd.trim().toLowerCase();
  if (!c) return [];
  switch (c) {
    case "help":
      return HELP;
    case "whoami":
      return [
        { type: "out", text: `${profile.name} — ${profile.role}` },
        { type: "out", text: profile.tagline },
        { type: "out", text: `Location: ${profile.location}` },
        { type: "out", text: `Status: ${profile.availability}` },
      ];
    case "skills":
      return skillCategories.flatMap((s) => [
        { type: "out", text: `${s.category}:` },
        { type: "out", text: `  ${s.items.join(", ")}` },
      ]);
    case "projects":
    case "ls":
      return projects.map((p) => ({
        type: "out",
        text: `  ${p.title.padEnd(14)} ${p.description.slice(0, 52)}…`,
      }));
    case "experience":
    case "exp":
      return experiences.map((e) => ({
        type: "out",
        text: `  ${e.period}  ${e.role} @ ${e.company}`,
      }));
    case "social":
      return [
        { type: "out", text: `  GitHub:    ${profile.socials.github}` },
        { type: "out", text: `  LinkedIn:  ${profile.socials.linkedin}` },
        { type: "out", text: `  Email:     ${profile.email}` },
      ];
    case "contact":
      return [
        { type: "out", text: `Email: ${profile.email}` },
        { type: "out", text: "→ scroll to the Contact section to send a message" },
      ];
    case "clear":
      return [{ type: "sys", text: "__clear__" }];
    case "sudo":
      return [{ type: "out", text: "nice try 😏 — but you're already in control" }];
    default:
      return [
        {
          type: "out",
          text: `command not found: ${c} — type 'help' for available commands`,
        },
      ];
  }
}

export function InteractiveTerminal() {
  const [lines, setLines] = useState<Line[]>([
    { type: "sys", text: "Connected to ShivamOS 16.1.3 — type 'help' to begin." },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const submit = () => {
    const cmd = input;
    const out = run(cmd);
    if (out.length === 1 && out[0].text === "__clear__") {
      setLines([]);
    } else {
      setLines((prev) => [
        ...prev,
        { type: "in", text: cmd },
        ...out,
      ]);
    }
    if (cmd.trim()) {
      setHistory((h) => [...h, cmd]);
    }
    setHistIdx(-1);
    setInput("");
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === -1) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
      className="relative w-full max-w-md"
    >
      <div className="absolute -inset-4 rounded-2xl bg-fuchsia-500/15 blur-2xl" />
      <div
        className="relative overflow-hidden rounded-xl border border-fuchsia-300/15 bg-[#0c0817]/90 shadow-2xl backdrop-blur-md"
        onClick={() => inputRef.current?.focus()}
      >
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

        {/* body */}
        <div
          ref={scrollRef}
          className="h-[300px] overflow-y-auto p-4 font-mono text-[12.5px] leading-relaxed sm:text-[13px] [scrollbar-width:thin]"
        >
          {lines.map((l, i) => (
            <div key={i} className="whitespace-pre-wrap break-words">
              {l.type === "in" ? (
                <span>
                  <span className="text-fuchsia-400">{PROMPT}</span>{" "}
                  <span className="text-foreground/90">{l.text}</span>
                </span>
              ) : l.type === "sys" ? (
                <span className="text-violet-300/80">{l.text}</span>
              ) : (
                <span className="text-foreground/75">{l.text}</span>
              )}
            </div>
          ))}

          {/* live input line */}
          <div className="flex items-center">
            <span className="text-fuchsia-400">{PROMPT}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-label="Terminal input"
              className="ml-2 flex-1 bg-transparent font-mono text-foreground/90 caret-fuchsia-400 outline-none"
            />
          </div>
        </div>
      </div>
      <p className="mt-2 text-center font-mono text-[10px] text-muted-foreground/60">
        try: <span className="text-fuchsia-300">help</span> ·{" "}
        <span className="text-fuchsia-300">whoami</span> ·{" "}
        <span className="text-fuchsia-300">skills</span> · ↑↓ history
      </p>
    </motion.div>
  );
}
