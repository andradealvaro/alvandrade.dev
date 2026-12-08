"use client";

import { motion } from "framer-motion";
import { inViewOnce, reveal } from "@/lib/motion";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
}

export function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={inViewOnce}
      variants={reveal}
    >
      <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
        <span>■</span>
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-fg">
        {title}
      </h2>
    </motion.div>
  );
}
