"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  GraduationCap,
  Code2,
  Cloud,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  profile,
  stats,
  skillCategories,
  experiences,
  educations,
} from "@/lib/portfolio-data";
import { SectionHeading } from "@/components/portfolio/section-heading";
import { ContributionGraph } from "@/components/portfolio/contribution-graph";

function useCountUp(target: number, run: boolean, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, duration]);
  return value;
}

function StatCard({
  value,
  suffix,
  label,
  run,
}: {
  value: number;
  suffix: string;
  label: string;
  run: boolean;
}) {
  const count = useCountUp(value, run);
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 text-center backdrop-blur-sm">
      <div className="text-3xl font-bold text-white sm:text-4xl">
        {count}
        <span className="text-primary">{suffix}</span>
      </div>
      <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

const categoryIcons = [Code2, Layers, Cloud];

export function About() {
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsRun, setStatsRun] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStatsRun(true);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="about" className="relative px-4 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {/* heading */}
        <SectionHeading
          eyebrow="Get to know me"
          title="About Me"
          className="mb-12"
        />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* LEFT: bio + stats */}
          <div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="space-y-4 text-[15px] leading-relaxed text-muted-foreground"
            >
              {profile.about.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </motion.div>

            {/* stats */}
            <div
              ref={statsRef}
              className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
              {stats.map((s) => (
                <StatCard
                  key={s.label}
                  value={s.value}
                  suffix={s.suffix}
                  label={s.label}
                  run={statsRun}
                />
              ))}
            </div>

            {/* skills */}
            <div className="mt-8 space-y-4">
              {skillCategories.map((cat, i) => {
                const Icon = categoryIcons[i] ?? Code2;
                return (
                  <motion.div
                    key={cat.category}
                    initial={{ y: 20, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                  >
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                      <Icon className="h-4 w-4 text-primary" />
                      {cat.category}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {cat.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* GitHub-style contribution graph */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5 }}
              className="mt-8"
            >
              <ContributionGraph />
            </motion.div>
          </div>

          {/* RIGHT: experience + education */}
          <div className="space-y-8">
            {/* experience */}
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-5 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-white">Experience</h3>
              </div>
              <div className="relative space-y-6 border-l border-white/10 pl-6">
                {experiences.map((exp) => (
                  <div key={exp.role} className="relative">
                    <span
                      className={`absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#0a0612] ${
                        exp.current ? "bg-fuchsia-400" : "bg-muted-foreground"
                      }`}
                    />
                    {exp.current && (
                      <span className="absolute -left-[37px] top-0.5 h-5 w-5 animate-ping rounded-full bg-fuchsia-400/30" />
                    )}
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-semibold text-white">{exp.role}</h4>
                      <span className="text-xs text-muted-foreground">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-primary">
                      {exp.company}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* education */}
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-5 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-white">Education</h3>
              </div>
              <div className="relative space-y-6 border-l border-white/10 pl-6">
                {educations.map((edu) => (
                  <div key={edu.degree} className="relative">
                    <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#0a0612] bg-fuchsia-400" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-semibold text-white">{edu.degree}</h4>
                      <span className="text-xs text-muted-foreground">
                        {edu.period}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-primary">
                      {edu.school}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {edu.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* vision card */}
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-primary/20 bg-primary/5 p-5"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-white">
                  2026 Vision
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Diving deeper into Generative AI — building intelligent,
                human-centered products.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
