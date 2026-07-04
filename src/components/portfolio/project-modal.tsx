"use client";

/**
 * Project case-study modal. Reads the currently-open project title from the
 * UI store and renders a detailed Dialog (narrative deep-dive) — no new route
 * required.
 */

import {
  Wallet,
  Car,
  Store,
  GraduationCap,
  Music,
  Leaf,
  ExternalLink,
  Github,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { projects } from "@/lib/portfolio-data";
import { useUI } from "@/lib/ui-store";

const iconMap: Record<string, LucideIcon> = {
  Wallet,
  Car,
  Store,
  GraduationCap,
  Music,
  Leaf,
};

export function ProjectModal() {
  const openTitle = useUI((s) => s.openProject);
  const setOpen = useUI((s) => s.setOpenProject);
  const project = projects.find((p) => p.title === openTitle) ?? null;
  const Icon = project ? iconMap[project.icon] ?? Wallet : Wallet;

  return (
    <Dialog open={!!project} onOpenChange={(o) => !o && setOpen(null)}>
      <DialogContent className="max-h-[88vh] overflow-y-auto border-white/10 bg-card/95 p-0 backdrop-blur-xl sm:max-w-2xl">
        {project && (
          <>
            {/* Gradient header */}
            <div
              className={`relative flex h-40 items-center justify-center overflow-hidden rounded-t-lg bg-gradient-to-br ${project.gradient}`}
            >
              <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_45%)]" />
              <Icon className="h-16 w-16 text-white/90" />
            </div>

            <div className="p-6 pt-5">
              <DialogHeader className="mb-1 space-y-0 text-left">
                <DialogTitle className="text-2xl font-bold text-white">
                  {project.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  {project.description}
                </DialogDescription>
              </DialogHeader>

              {/* Highlights grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {project.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-xl border border-white/8 bg-white/[0.03] p-3"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {h.label}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-foreground">
                      {h.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Overview */}
              <h4 className="mt-6 text-sm font-semibold uppercase tracking-wider text-primary">
                Overview
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {project.longDescription}
              </p>

              {/* Key features */}
              <h4 className="mt-6 text-sm font-semibold uppercase tracking-wider text-primary">
                Key features
              </h4>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-foreground/90"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>

              {/* Tech */}
              <h4 className="mt-6 text-sm font-semibold uppercase tracking-wider text-primary">
                Tech stack
              </h4>
              <div className="mt-3 flex flex-wrap gap-1.5">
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

              {/* Links */}
              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <Button
                    asChild
                    className="gap-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <a href={project.liveUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-4 w-4" /> Live demo
                    </a>
                  </Button>
                )}
                {project.sourceUrl && (
                  <Button
                    asChild
                    variant="outline"
                    className="gap-2 rounded-full border-white/15 bg-white/5 text-foreground hover:bg-white/10 hover:text-white"
                  >
                    <a
                      href={project.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Github className="h-4 w-4" /> Source code
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
