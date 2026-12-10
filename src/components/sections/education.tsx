"use client";

import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useContent } from "@/i18n/locale-context";
import { SectionHeading } from "./section-heading";

export function Education() {
  const { education, languages, ui } = useContent();
  return (
    <section id="formacao" className="border-b border-border">
      <div className="mx-auto max-w-4xl px-6 py-24">
        <SectionHeading eyebrow={ui.education.eyebrow} title={ui.education.title} />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[1fr_260px]">
          <div className="space-y-6">
            {education.map((item, index) => (
              <motion.div
                key={item.institution}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.35, delay: index * 0.08, ease: "easeOut" }}
                className="rounded-xl border border-border p-5"
              >
                <h3 className="font-display text-base font-semibold text-fg">
                  {item.degree}
                </h3>
                <p className="mt-1 text-sm text-fg-muted">{item.institution}</p>
                <p className="mt-1 font-mono text-xs font-medium text-accent">
                  {item.period}
                </p>

                {item.coursework && item.coursework.length > 0 && (
                  <div className="mt-5 border-t border-border pt-4">
                    <h4 className="text-xs font-semibold text-fg">
                      {ui.education.coursework}
                    </h4>
                    <ul className="mt-2.5 flex flex-wrap gap-2">
                      {item.coursework.map((subject) => (
                        <li
                          key={subject}
                          className="rounded-md border border-border bg-bg-subtle px-2.5 py-1 font-mono text-[11px] text-fg-muted"
                        >
                          {subject}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.extension && (
                  <div className="mt-4 border-t border-border pt-4">
                    <h4 className="text-xs font-semibold text-fg">
                      {ui.education.extension}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                      <span className="font-medium text-fg">{item.extension.name}.</span>{" "}
                      {item.extension.description}
                    </p>
                    <a
                      href={item.extension.href}
                      className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {ui.education.seeProject}
                      <ArrowUp size={13} aria-hidden />
                    </a>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
            className="rounded-xl border border-slate-200 bg-slate-100/80 p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
          >
            <h3 className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {ui.education.languages}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {languages.map((lang) => (
                <li key={lang.name} className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase text-slate-700 dark:text-slate-300">
                    {lang.name}
                  </span>
                  <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                    {lang.level.toUpperCase()}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
