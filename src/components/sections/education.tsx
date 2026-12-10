"use client";

import { motion } from "framer-motion";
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

                {(!!item.coursework?.length || !!item.extension) && (
                  <dl className="mt-4 space-y-1.5 text-sm leading-relaxed text-fg-muted">
                    {item.coursework && item.coursework.length > 0 && (
                      <div>
                        <dt className="inline font-medium text-fg">{ui.education.coursework}: </dt>
                        <dd className="inline">{item.coursework.join(", ")}.</dd>
                      </div>
                    )}
                    {item.extension && (
                      <div>
                        <dt className="inline font-medium text-fg">{ui.education.extension}: </dt>
                        <dd className="inline">
                          <a
                            href={item.extension.href}
                            className="text-fg underline decoration-accent/50 underline-offset-2 transition-colors hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            {item.extension.name}
                          </a>
                          . {item.extension.description}
                        </dd>
                      </div>
                    )}
                  </dl>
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
                <li key={lang.name} className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs uppercase text-slate-700 dark:text-slate-300">
                    {lang.name}
                  </span>
                  <span className="w-24 shrink-0 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-center font-mono text-xs text-emerald-700 dark:text-emerald-400">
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
