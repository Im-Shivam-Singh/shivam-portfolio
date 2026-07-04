"use client";

/**
 * Reusable section heading with an eyebrow + a word-by-word staggered
 * reveal animation as it enters the viewport.
 */

import { motion } from "framer-motion";
import { type ReactNode } from "react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const word = {
  hidden: { y: "0.6em", opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  className?: string;
}) {
  const words = title.split(" ");
  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className={`text-center ${className ?? ""}`}
    >
      {eyebrow && (
        <motion.p
          variants={word}
          className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-primary"
        >
          {eyebrow}
        </motion.p>
      )}
      <h2 className="overflow-hidden text-3xl font-bold tracking-tight text-white sm:text-5xl">
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden align-bottom">
            <motion.span variants={word} className="mr-[0.25em] inline-block">
              {w}
            </motion.span>
          </span>
        ))}
      </h2>
      {subtitle && (
        <motion.p
          variants={word}
          className="mx-auto mt-4 max-w-xl text-muted-foreground"
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}
