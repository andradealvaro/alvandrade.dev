"use client";

import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, FileText } from "lucide-react";
import { COURSE_TOPICS, type AcademyCourse } from "@/data/resumeData";
import { useContent } from "@/i18n/locale-context";
import { reveal } from "@/lib/motion";

const BADGE_SIZE = 600;

// What the chosen course covers. Every panel stays in the page (hidden), so the
// text of all courses can still be found by search engines.
function CourseDetails({ course }: { course: AcademyCourse }) {
  const { ui } = useContent();
  return (
    <>
      <div className="flex items-start gap-5 sm:gap-7">
        <div className="min-w-0 flex-1">
          {/* On phones the row right above already carries the name. */}
          <p className="mb-3 hidden font-display text-xl font-bold leading-tight tracking-tight text-fg md:block">
            {course.name}
          </p>
          <p className="max-w-prose text-sm leading-relaxed text-fg-muted">{course.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={course.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ui.certification.openCertificate(course.name, course.issuer)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <FileText size={13} />
              {ui.academyCard.certificatePdf}
            </a>
            {course.verifyUrl && (
              <a
                href={course.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ui.certification.verifyBadge(course.name)}
                className="group inline-flex items-center gap-1 rounded text-xs font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {ui.academyCard.verifyCredly}
                <ArrowUpRight
                  size={13}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            )}
          </div>
        </div>

        <Image
          src={course.image}
          alt=""
          width={BADGE_SIZE}
          height={BADGE_SIZE}
          sizes="128px"
          className="hidden h-auto w-32 shrink-0 sm:block"
        />
      </div>

      {course.modules && (
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs font-semibold text-fg">{ui.academyCard.modules}</p>
          <ul className="mt-2.5 list-disc gap-x-8 pl-4 text-xs leading-relaxed text-fg-muted marker:text-accent sm:columns-2">
            {course.modules.map((m) => (
              <li key={m} className="mb-1.5 break-inside-avoid">
                {m}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 border-t border-border pt-5">
        <p className="text-xs font-semibold text-fg">{ui.academyCard.skills}</p>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {course.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-md border border-border px-2 py-1 text-xs text-fg-muted"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

// One row per course, grouped by topic, with a single course open at a time.
// From md up the details sit beside the list; on phones they open under the
// row. Built to grow: a new course adds one row, not another card.
export function AcademyShelf({ courses }: { courses: AcademyCourse[] }) {
  const { ui } = useContent();
  const groups = COURSE_TOPICS.map((topic) => ({
    topic,
    items: courses.filter((c) => c.topic === topic),
  })).filter((g) => g.items.length > 0);
  const [active, setActive] = useState(groups[0].items[0].slug);
  const tapped = useRef<{ row: HTMLElement; top: number } | null>(null);

  // On phones the course that closes may sit above the tapped row; keep that
  // row where the finger is instead of letting the page jump.
  useLayoutEffect(() => {
    if (!tapped.current) return;
    const { row, top } = tapped.current;
    tapped.current = null;
    const moved = row.getBoundingClientRect().top - top;
    if (moved) window.scrollBy({ top: moved, behavior: "instant" });
  }, [active]);

  return (
    <motion.div
      variants={reveal}
      // The last, flexible row takes the height the details have beyond the list.
      style={{ "--rows": groups.length + courses.length } as CSSProperties}
      className="overflow-hidden rounded-2xl border border-border bg-panel max-md:pb-2 md:grid md:grid-cols-[17rem_minmax(0,1fr)] md:grid-rows-[repeat(var(--rows),auto)_minmax(0.5rem,1fr)]"
    >
      {groups.map(({ topic, items }) => (
        <Fragment key={topic}>
          <p className="px-5 pb-1.5 pt-5 text-xs font-medium text-fg-muted md:col-start-1">
            {ui.academyCard.topics[topic]}
          </p>
          {items.map((course) => {
            const open = course.slug === active;
            return (
              <Fragment key={course.slug}>
                <h4 className="px-2 md:col-start-1">
                  <button
                    type="button"
                    id={`aba-${course.slug}`}
                    aria-expanded={open}
                    aria-controls={`curso-${course.slug}`}
                    onClick={(event) => {
                      if (open) return;
                      const row = event.currentTarget;
                      tapped.current = { row, top: row.getBoundingClientRect().top };
                      setActive(course.slug);
                    }}
                    className="group relative flex w-full items-center gap-3 rounded-lg p-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                  >
                    {open && (
                      <motion.span
                        layoutId="curso-cisco-ativo"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        className="absolute inset-0 rounded-lg border border-accent/40 bg-accent-soft/50"
                      />
                    )}
                    <Image
                      src={course.image}
                      alt=""
                      width={BADGE_SIZE}
                      height={BADGE_SIZE}
                      sizes="44px"
                      className={`relative h-auto w-11 shrink-0 transition-opacity duration-300 ${
                        open ? "opacity-100" : "opacity-65 group-hover:opacity-100"
                      }`}
                    />
                    <span className="relative min-w-0 flex-1">
                      <span
                        className={`block text-sm font-semibold leading-snug transition-colors ${
                          open ? "text-fg" : "text-fg-muted group-hover:text-fg"
                        }`}
                      >
                        {course.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] font-normal text-fg-muted">
                        {course.hours
                          ? `${course.earnedOn} · ${ui.academyCard.hours(course.hours)}`
                          : course.earnedOn}
                      </span>
                    </span>
                    <ChevronDown
                      size={16}
                      aria-hidden
                      className={`relative mr-1 shrink-0 text-fg-muted transition-transform duration-300 md:hidden ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h4>
                <div
                  role="region"
                  id={`curso-${course.slug}`}
                  aria-labelledby={`aba-${course.slug}`}
                  hidden={!open}
                  className="px-5 pb-5 pt-4 md:col-start-2 md:[grid-row:1/-1] md:border-l md:border-border md:p-8"
                >
                  <CourseDetails course={course} />
                </div>
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </motion.div>
  );
}
