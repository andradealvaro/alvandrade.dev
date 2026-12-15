"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import type { Course } from "@/data/resumeData";
import { useContent } from "@/i18n/locale-context";
import { EASE_OUT, inViewOnce, reveal, stagger } from "@/lib/motion";
import { useTilt } from "../use-tilt";
import { AcademyShelf } from "./academy-shelf";
import { CertificationFeature } from "./certification-feature";
import { SectionHeading } from "./section-heading";

const BADGE_W = 1200;
const BADGE_H = 819;

function VerifyLink({ course, compact = false }: { course: Course; compact?: boolean }) {
  const { ui } = useContent();
  return (
    <a
      href={course.verifyUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ui.courses.verifyAria(course.name)}
      className="group inline-flex items-center gap-1 rounded font-mono text-xs font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      {compact ? ui.courses.verify : ui.courses.verifyBadge}
      <ArrowUpRight
        size={13}
        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}

// Large badge that leans slightly toward the pointer, like a card in hand.
function BadgePreview({ course }: { course: Course }) {
  const tilt = useTilt();
  const { ui } = useContent();

  return (
    <div className="[perspective:1100px]" {...tilt.handlers}>
      <motion.div
        style={tilt.style}
        className="relative aspect-[1200/819] overflow-hidden rounded-xl border border-border shadow-2xl shadow-black/30"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={course.slug}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="absolute inset-0"
          >
            <Image
              src={course.image}
              alt={ui.courses.claudeBadgeAlt(course.name, course.date)}
              width={BADGE_W}
              height={BADGE_H}
              sizes="(min-width: 768px) 440px, 100vw"
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function DesktopGallery() {
  const { courses, ui } = useContent();
  const [selectedSlug, setSelectedSlug] = useState(courses[0].slug);
  const selected = courses.find((c) => c.slug === selectedSlug) ?? courses[0];
  const setSelected = (course: Course) => setSelectedSlug(course.slug);

  return (
    <div className="hidden grid-cols-[1.05fr_1fr] items-start gap-10 md:grid">
      <motion.div variants={reveal}>
        <BadgePreview course={selected} />
        <div className="relative mt-5 min-h-[5.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected.slug}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              <h4 className="font-display text-lg font-semibold text-fg">{selected.name}</h4>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{selected.description}</p>
              <div className="mt-2 flex items-center gap-4">
                <span className="font-mono text-xs text-fg-muted">{selected.date}</span>
                <VerifyLink course={selected} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.ul variants={stagger(0.06)} className="space-y-1" aria-label={ui.courses.completed}>
        {courses.map((course) => {
          const isActive = course.slug === selected.slug;
          return (
            <motion.li key={course.slug} variants={reveal}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelected(course)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setSelected(course);
                }}
                className="group relative flex w-full items-center gap-4 rounded-lg p-2.5 text-left transition-colors hover:bg-bg-subtle/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {isActive && (
                  <motion.span
                    layoutId="curso-ativo"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute inset-0 rounded-lg border border-accent/40 bg-accent-soft/50"
                  />
                )}
                <Image
                  src={course.image}
                  alt=""
                  width={BADGE_W}
                  height={BADGE_H}
                  sizes="88px"
                  className={`relative w-[88px] shrink-0 rounded-md border border-border transition-opacity duration-300 ${
                    isActive ? "opacity-100" : "opacity-60 group-hover:opacity-90"
                  }`}
                />
                <span className="relative min-w-0">
                  <span
                    className={`block text-sm font-semibold leading-snug transition-colors ${
                      isActive ? "text-fg" : "text-fg-muted group-hover:text-fg"
                    }`}
                  >
                    {course.name}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] text-fg-muted">
                    {course.date}
                  </span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}

function MobileCarousel() {
  const { courses, ui } = useContent();
  return (
    <motion.ul
      variants={stagger(0.07)}
      aria-label={ui.courses.completed}
      className="custom-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 md:hidden"
    >
      {courses.map((course) => (
        <motion.li key={course.slug} variants={reveal} className="w-[80%] shrink-0 snap-start">
          <Image
            src={course.image}
            alt={ui.courses.claudeBadgeAlt(course.name, course.date)}
            width={BADGE_W}
            height={BADGE_H}
            sizes="80vw"
            className="w-full rounded-xl border border-border"
          />
          <h4 className="mt-3 font-display text-base font-semibold text-fg">{course.name}</h4>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{course.description}</p>
          <div className="mt-2 flex items-center gap-4">
            <span className="font-mono text-xs text-fg-muted">{course.date}</span>
            <VerifyLink course={course} compact />
          </div>
        </motion.li>
      ))}
    </motion.ul>
  );
}

export function Courses() {
  const { courses, fortinetTrack, fortinetCourses, ciscoCourses, coursesInProgress, ui } =
    useContent();
  const courseCount = courses.length + fortinetCourses.length + ciscoCourses.length;
  return (
    <section id="cursos" className="border-b border-border">
      <div className="mx-auto max-w-4xl px-6 py-24">
        <SectionHeading eyebrow={ui.courses.eyebrow} title={ui.courses.title} />
        <p className="mt-3 text-balance text-sm leading-relaxed text-fg-muted">
          {ui.courses.summary(fortinetTrack.items.length, courseCount)}
        </p>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(0.08)}
          className="mt-10"
        >
          <CertificationFeature track={fortinetTrack} />
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(0.08)}
          className="mt-14"
        >
          <motion.h3 variants={reveal} className="mb-5 font-display text-lg font-semibold text-fg">
            {ui.courses.fortinetHeading}
          </motion.h3>
          <ul className="space-y-4">
            {fortinetCourses.map((course) => (
              <motion.li
                key={course.slug}
                variants={reveal}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-panel p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-6"
              >
                <div className="min-w-0">
                  <h4 className="font-display text-base font-semibold text-fg">{course.name}</h4>
                  <p className="mt-1 font-mono text-xs text-fg-muted">
                    {course.earnedOn} · {ui.academyCard.hours(course.hours)}
                  </p>
                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-fg-muted">
                    {course.description}
                  </p>
                </div>
                <a
                  href={course.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ui.certification.openCertificate(course.name, course.issuer)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:self-center"
                >
                  <FileText size={13} />
                  {ui.academyCard.certificatePdf}
                </a>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(0.08)}
          className="mt-14"
        >
          <motion.h3 variants={reveal} className="mb-5 font-display text-lg font-semibold text-fg">
            {ui.courses.ciscoHeading}
          </motion.h3>
          <AcademyShelf courses={ciscoCourses} />

          <motion.div
            variants={reveal}
            className="mt-5 flex items-start gap-2.5 text-sm text-fg-muted"
          >
            <span className="relative mt-1.5 flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <p>
              {ui.courses.inProgress}{" "}
              {coursesInProgress.map((item, i) => (
                <span key={item}>
                  {i > 0 && (i === coursesInProgress.length - 1 ? ui.courses.and : ", ")}
                  <span className="text-fg">{item}</span>
                </span>
              ))}
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(0.08)}
          className="mt-14"
        >
          <motion.h3 variants={reveal} className="mb-5 font-display text-lg font-semibold text-fg">
            {ui.courses.claudeHeading}
          </motion.h3>
          <DesktopGallery />
          <MobileCarousel />
        </motion.div>
      </div>
    </section>
  );
}
