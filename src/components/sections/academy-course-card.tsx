"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import type { AcademyCourse } from "@/data/resumeData";
import { reveal } from "@/lib/motion";
import { useTilt } from "../use-tilt";
import { useContent } from "@/i18n/locale-context";

const BADGE_SIZE = 600;

export function AcademyCourseCard({ course }: { course: AcademyCourse }) {
  const tilt = useTilt(7, 6);
  const { ui } = useContent();

  return (
    <motion.article
      variants={reveal}
      aria-labelledby={`curso-${course.slug}`}
      className="relative overflow-hidden rounded-2xl border border-border bg-panel"
    >
      {/* Wash taken from the badge's cyan, kept behind it only. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#1fa8d6]/15 blur-3xl"
      />

      <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[168px_1fr] md:gap-10">
        <div className="[perspective:900px]" {...tilt.handlers}>
          <motion.div style={tilt.style} className="mx-auto w-36 md:w-full">
            <Image
              src={course.image}
              alt={ui.academyCard.badgeAlt(course.name, course.issuer, course.earnedOn)}
              width={BADGE_SIZE}
              height={BADGE_SIZE}
              sizes="(min-width: 768px) 168px, 144px"
              className="h-auto w-full [filter:drop-shadow(0_18px_26px_rgb(0_0_0/0.4))]"
            />
          </motion.div>
        </div>

        <div className="min-w-0">
          <h4
            id={`curso-${course.slug}`}
            className="font-display text-xl font-bold leading-tight tracking-tight text-fg sm:text-2xl"
          >
            {course.name}
          </h4>
          <p className="mt-1 text-sm font-medium text-fg-muted">{course.issuer}</p>
          <p className="mt-1 font-mono text-xs text-fg-muted">
            {course.hours ? `${course.earnedOn} · ${ui.academyCard.hours(course.hours)}` : course.earnedOn}
          </p>

          <p className="mt-4 max-w-prose text-sm leading-relaxed text-fg-muted">
            {course.description}
          </p>

          {course.modules && (
            <div className="mt-5">
              <p className="text-xs font-semibold text-fg">{ui.academyCard.modules}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-fg-muted marker:text-accent sm:columns-2 sm:gap-x-8">
                {course.modules.map((m) => (
                  <li key={m} className="break-inside-avoid">
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          )}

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

          <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-fg-muted">
            <span className="font-semibold text-fg">{ui.certification.skills}</span>
            {course.skills.join(", ")}.
          </p>
        </div>
      </div>
    </motion.article>
  );
}
