"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import type { AcademyCourse } from "@/data/resumeData";
import { useContent } from "@/i18n/locale-context";
import { reveal } from "@/lib/motion";

const BADGE_SIZE = 600;

// What the chosen badge covers. Every panel stays in the page (hidden), so the
// text of all courses can still be found by search engines.
function CourseDetails({ course }: { course: AcademyCourse }) {
  const { ui } = useContent();
  return (
    <>
      <div className={course.modules && "grid gap-x-10 gap-y-6 md:grid-cols-2"}>
        <div className="min-w-0">
          <h4 className="font-display text-xl font-bold leading-tight tracking-tight text-fg">
            {course.name}
          </h4>
          <p className="mt-1.5 font-mono text-xs text-fg-muted">
            {course.hours
              ? `${course.earnedOn} · ${ui.academyCard.hours(course.hours)}`
              : course.earnedOn}
          </p>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-fg-muted">
            {course.description}
          </p>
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

        {course.modules && (
          <div className="min-w-0">
            <p className="text-xs font-semibold text-fg">{ui.academyCard.modules}</p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-fg-muted marker:text-accent">
              {course.modules.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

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

// The badges share one shelf, side by side; picking one opens its details
// below. A new course adds a badge to the shelf instead of another tall card.
export function AcademyShelf({ courses }: { courses: AcademyCourse[] }) {
  const { ui } = useContent();
  const [active, setActive] = useState(courses[0].slug);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent, index: number) {
    const last = courses.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActive(courses[target].slug);
    tabs.current[target]?.focus();
  }

  return (
    <motion.div
      variants={reveal}
      className="overflow-hidden rounded-2xl border border-border bg-panel"
    >
      <div
        role="tablist"
        aria-label={ui.courses.ciscoHeading}
        className="grid grid-cols-3 gap-1 border-b border-border p-2 sm:gap-2 sm:p-3"
      >
        {courses.map((course, index) => {
          const selected = course.slug === active;
          return (
            <button
              key={course.slug}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`aba-${course.slug}`}
              aria-selected={selected}
              aria-controls={`curso-${course.slug}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(course.slug)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className="group relative flex flex-col items-center gap-3 rounded-lg px-1.5 py-3 text-center focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-3 sm:py-5"
            >
              {selected && (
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
                sizes="(min-width: 640px) 128px, 84px"
                className={`relative h-auto w-full max-w-[84px] transition-opacity duration-300 sm:max-w-32 ${
                  selected ? "opacity-100" : "opacity-65 group-hover:opacity-100"
                }`}
              />
              <span
                className={`relative text-balance text-xs font-semibold leading-snug transition-colors sm:text-sm ${
                  selected ? "text-fg" : "text-fg-muted group-hover:text-fg"
                }`}
              >
                {course.name}
              </span>
            </button>
          );
        })}
      </div>

      {courses.map((course) => (
        <div
          key={course.slug}
          role="tabpanel"
          id={`curso-${course.slug}`}
          aria-labelledby={`aba-${course.slug}`}
          hidden={course.slug !== active}
          className="p-5 sm:p-8"
        >
          <CourseDetails course={course} />
        </div>
      ))}
    </motion.div>
  );
}
