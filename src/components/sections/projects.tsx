"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Folder } from "lucide-react";
import type { Project } from "@/data/resumeData";
import { useContent } from "@/i18n/locale-context";
import { inViewOnce, reveal, stagger } from "@/lib/motion";
import { CountUp } from "../count-up";
import { ProjectModal } from "../project-modal";
import { NfShowcase } from "./nf-showcase";
import { SectionHeading } from "./section-heading";

const LANGUAGE_COLOR: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
};

const CARD =
  "flex flex-col rounded-xl border border-border bg-panel/60 p-5 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/10";

function CardTop({ project }: { project: Project }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-fg-muted">
        <Folder size={16} />
        <span className="rounded bg-bg-subtle px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide">
          main
        </span>
      </div>
      <span className="rounded bg-accent-soft px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-accent">
        {project.status}
      </span>
    </div>
  );
}

function CardBottom({
  project,
  onOpen,
  label,
}: {
  project: Project;
  onOpen: () => void;
  label?: string;
}) {
  const { ui } = useContent();
  return (
    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: LANGUAGE_COLOR[project.language] ?? "#8b949e" }}
        />
        {project.language}
      </span>
      <button
        type="button"
        onClick={onOpen}
        className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded font-mono text-xs font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        {label ?? ui.projects.details}
        <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}

function FeaturedProject({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsVisible = useInView(statsRef, inViewOnce);
  const { productionSnapshot, ui } = useContent();

  return (
    <motion.article
      variants={reveal}
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      className={`${CARD} md:p-7`}
    >
      <CardTop project={project} />
      <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-fg">
        {project.name}
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">
        {project.summary}
      </p>

      {project.stats && (
        <div ref={statsRef} className="mt-6">
          <dl className="grid grid-cols-3 gap-4 border-y border-border py-5">
            {project.stats.map((stat, i) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-xs leading-snug text-fg-muted">{stat.label}</dt>
                <dd className="font-display text-3xl font-bold leading-none text-accent md:text-4xl">
                  <CountUp value={stat.value} start={statsVisible} delay={i * 0.12} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 font-mono text-[10px] text-fg-muted/80">
            # {productionSnapshot.recordedOn}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <span key={tech} className="rounded bg-bg-subtle px-2 py-1 font-mono text-[11px] text-fg-muted">
            {tech}
          </span>
        ))}
      </div>

      <CardBottom project={project} onOpen={onOpen} label={ui.projects.featuredDetails} />
    </motion.article>
  );
}

export function Projects() {
  const [active, setActive] = useState<Project | null>(null);
  const { projects, howIWork, ui } = useContent();
  const [featured, ...rest] = projects;

  return (
    <section id="projetos" className="border-b border-border">
      <div className="mx-auto max-w-4xl px-6 py-24">
        <SectionHeading eyebrow={ui.projects.eyebrow} title={ui.projects.title} />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(0.09)}
          className="mt-12 space-y-5"
        >
          <FeaturedProject project={featured} onOpen={() => setActive(featured)} />
          <NfShowcase />

          <motion.div variants={stagger(0.09)} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((project) => (
              <motion.article
                key={project.slug}
                variants={reveal}
                whileHover={{ y: -4, transition: { duration: 0.25 } }}
                className={CARD}
              >
                <CardTop project={project} />
                <h3 className="mt-4 font-display text-base font-semibold text-fg">
                  {project.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{project.summary}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 3).map((tech) => (
                    <span key={tech} className="rounded bg-bg-subtle px-2 py-1 font-mono text-[11px] text-fg-muted">
                      {tech}
                    </span>
                  ))}
                </div>
                <CardBottom project={project} onOpen={() => setActive(project)} />
              </motion.article>
            ))}
          </motion.div>

          <motion.p variants={reveal} className="max-w-2xl pt-4 text-sm leading-relaxed text-fg">
            <span className="font-semibold">{ui.projects.howIWork}</span>{" "}
            <span className="text-fg-muted">{howIWork}</span>
          </motion.p>
        </motion.div>
      </div>

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}
