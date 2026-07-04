"use client";

/**
 * Command palette (⌘K / Ctrl+K). Jump to sections, open project case-study
 * modals, or open social links. Uses the shared UI store so opening a project
 * here triggers the global ProjectModal.
 */

import { useEffect } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Home,
  FolderGit2,
  MessageSquareQuote,
  User,
  Mail,
  Github,
  Linkedin,
  Sparkles,
  Rocket,
} from "lucide-react";
import {
  paletteSections,
  projects,
  profile,
} from "@/lib/portfolio-data";
import { useUI } from "@/lib/ui-store";

export function CommandPalette() {
  const open = useUI((s) => s.paletteOpen);
  const setOpen = useUI((s) => s.setPaletteOpen);
  const setOpenProject = useUI((s) => s.setOpenProject);

  // Global hotkey ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const go = (href: string) => {
    setOpen(false);
    requestAnimationFrame(() => {
      document
        .querySelector(href)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const openProj = (title: string) => {
    setOpen(false);
    requestAnimationFrame(() => setOpenProject(title));
  };

  const icons = [Home, FolderGit2, MessageSquareQuote, User, Mail];

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigate">
          {paletteSections.map((s, i) => {
            const Icon = icons[i] ?? Home;
            return (
              <CommandItem
                key={s.href}
                onSelect={() => go(s.href)}
                className="cursor-pointer"
              >
                <Icon className="mr-2 h-4 w-4 text-muted-foreground" />
                <span>{s.label}</span>
                <span className="ml-auto text-xs text-muted-foreground/60">
                  {s.hint}
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Projects">
          {projects.map((p) => (
            <CommandItem
              key={p.title}
              onSelect={() => openProj(p.title)}
              className="cursor-pointer"
            >
              <Rocket className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>{p.title}</span>
              <span className="ml-auto text-xs text-muted-foreground/60">
                Case study
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Connect">
          <CommandItem
            onSelect={() => {
              setOpen(false);
              window.open(profile.socials.github, "_blank");
            }}
            className="cursor-pointer"
          >
            <Github className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Open GitHub</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setOpen(false);
              window.open(profile.socials.linkedin, "_blank");
            }}
            className="cursor-pointer"
          >
            <Linkedin className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Open LinkedIn</span>
          </CommandItem>
          <CommandItem onSelect={() => go("#contact")} className="cursor-pointer">
            <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Send a message</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

/** Floating button + hint to surface the palette. */
export function CommandHint() {
  const setOpen = useUI((s) => s.setPaletteOpen);
  return (
    <button
      onClick={() => setOpen(true)}
      className="group fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-full border border-white/10 bg-card/70 px-3 py-2 text-xs text-muted-foreground backdrop-blur-md transition-colors hover:border-primary/40 hover:text-foreground lg:flex"
      aria-label="Open command palette"
    >
      <Sparkles className="h-3.5 w-3.5 text-primary" />
      <span>Press</span>
      <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">
        ⌘K
      </kbd>
    </button>
  );
}
