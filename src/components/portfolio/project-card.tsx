"use client";

/**
 * Enhanced project card with:
 *  - 3D tilt that follows the cursor (Framer Motion motion values).
 *  - A radial spotlight glow that tracks the pointer (CSS vars).
 *  - A "View case study" affordance that opens the project modal.
 */

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Github,
  ExternalLink,
  Wallet,
  Car,
  Store,
  GraduationCap,
  Music,
  Leaf,
  Maximize2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Project } from "@/lib/portfolio-data";
import { useUI } from "@/lib/ui-store";
import { useRef, type MouseEvent } from "react";

const iconMap: Record<string, LucideIcon> = {
  Wallet,
  Car,
  Store,
  GraduationCap,
  Music,
  Leaf,
};

const item = {
  hidden: { y: 28, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

export function ProjectCard({ project }: { project: Project }) {
  const Icon = iconMap[project.icon] ?? Wallet;
  const setOpen = useUI((s) => s.setOpenProject);
  const ref = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), {
    stiffness: 200,
    damping: 18,
  });
  const ry = useSpring(useTransform(mx, [0, 1], [-7, 7]), {
    stiffness: 200,
    damping: 18,
  });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div variants={item}>
      <motion.article
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-sm [transform-style:preserve-3d]"
      >
        {/* spotlight overlay */}
        <div
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(220px circle at var(--mx) var(--my), rgba(255,255,255,0.12), transparent 60%)",
          }}
        />

        {/* gradient header */}
        <div
          className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${project.gradient}`}
        >
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_45%)]" />
          <Icon className="h-16 w-16 text-white/90 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3" />
          <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-end gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 transition-transform duration-300 group-hover:translate-y-0">
            {project.liveUrl && (
              <Button
                asChild
                size="sm"
                className="gap-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <a href={project.liveUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" /> Live
                </a>
              </Button>
            )}
            {project.sourceUrl && (
              <Button
                asChild
                size="sm"
                variant="outline"
                className="gap-1.5 rounded-full border-white/20 bg-black/30 text-white hover:bg-black/50"
              >
                <a href={project.sourceUrl} target="_blank" rel="noreferrer">
                  <Github className="h-3.5 w-3.5" /> Code
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* body */}
        <div className="relative z-10 flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="text-lg font-semibold text-white">{project.title}</h3>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>

          <ul className="mb-4 grid grid-cols-2 gap-1.5">
            {project.features.map((f) => (
              <li
                key={f}
                className="flex items-center gap-1.5 text-xs text-muted-foreground/90"
              >
                <span className="h-1 w-1 rounded-full bg-primary" />
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="rounded-full border border-white/10 bg-white/5 text-xs font-normal text-foreground/80"
              >
                {tag}
              </Badge>
            ))}
          </div>

          {/* Case study trigger */}
          <button
            onClick={() => setOpen(project.title)}
            data-cursor
            className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
          >
            <Maximize2 className="h-3 w-3" />
            View case study
          </button>
        </div>

        {/* glow border on hover */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 [box-shadow:inset_0_0_0_1px_rgba(255,255,255,0.3),0_12px_40px_-12px_rgba(255,255,255,0.25)]" />
      </motion.article>
    </motion.div>
  );
}
