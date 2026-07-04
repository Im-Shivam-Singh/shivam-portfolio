"use client";

import { motion } from "framer-motion";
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
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { projects, type Project } from "@/lib/portfolio-data";

const iconMap: Record<string, LucideIcon> = {
  Wallet,
  Car,
  Store,
  GraduationCap,
  Music,
  Leaf,
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { y: 28, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

function ProjectCard({ project }: { project: Project }) {
  const Icon = iconMap[project.icon] ?? Wallet;
  return (
    <motion.article
      variants={item}
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-sm"
    >
      {/* gradient header */}
      <div
        className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${project.gradient}`}
      >
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_45%)]" />
        <Icon className="h-16 w-16 text-white/90 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3" />
        {/* hover overlay links */}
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
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2">
          <h3 className="text-lg font-semibold text-white">{project.title}</h3>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        {/* features */}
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

        {/* tags */}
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
      </div>

      {/* glow border on hover */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 [box-shadow:inset_0_0_0_1px_rgba(45,212,191,0.4),0_12px_40px_-12px_rgba(45,212,191,0.35)]" />
    </motion.article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="relative px-4 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {/* heading */}
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-primary">
            Selected work
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Featured Projects
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            A mix of full-stack apps, real-time platforms, and developer tools I&apos;ve
            designed, built, and shipped.
          </p>
        </motion.div>

        {/* grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {projects.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
