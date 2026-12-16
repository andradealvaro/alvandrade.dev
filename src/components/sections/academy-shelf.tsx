"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, ChevronRight, FileText, X } from "lucide-react";
import { COURSE_TOPICS, type AcademyCourse } from "@/data/resumeData";
import { useContent } from "@/i18n/locale-context";
import { reveal, stagger } from "@/lib/motion";

const BADGE_SIZE = 600;

// Everything beyond the badge itself lives here, one click away. The window has
// the same size for every course; a long one scrolls inside.
function CourseDialog({
  course,
  dialogRef,
}: {
  course: AcademyCourse;
  dialogRef: (node: HTMLDialogElement | null) => void;
}) {
  const { ui } = useContent();
  const titleId = `curso-${course.slug}`;

  // A click on the dialog element itself is a click on the backdrop.
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={closeOnBackdrop}
      className="m-auto h-[min(36rem,86dvh)] w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-panel p-0 text-fg opacity-0 shadow-2xl shadow-black/40 transition-[opacity,translate,overlay,display] duration-200 ease-out transition-discrete backdrop:bg-black/60 open:opacity-100 motion-safe:translate-y-2 motion-safe:open:translate-y-0 starting:open:opacity-0 motion-safe:starting:open:translate-y-2 max-sm:mb-0 max-sm:h-[82dvh] max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-4 border-b border-border p-5 sm:gap-5 sm:p-6">
          <Image
            src={course.image}
            alt=""
            width={BADGE_SIZE}
            height={BADGE_SIZE}
            sizes="80px"
            className="h-auto w-16 shrink-0 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <h4
              id={titleId}
              className="font-display text-xl font-bold leading-tight tracking-tight text-fg"
            >
              {course.name}
            </h4>
            <p className="mt-1 text-sm text-fg-muted">
              {course.hours
                ? `${ui.academyCard.hours(course.hours)}, ${course.earnedOn}`
                : course.earnedOn}
            </p>
          </div>
          <form method="dialog" className="self-start">
            <button
              aria-label={ui.academyCard.close}
              className="-mr-2 -mt-2 flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X size={18} aria-hidden />
            </button>
          </form>
        </header>

        <div className="custom-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed text-fg-muted sm:p-6">
          <p>{course.description}</p>
          {course.modules && (
            <div>
              <p className="font-semibold text-fg">{ui.academyCard.modules}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 marker:text-accent">
                {course.modules.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="font-semibold text-fg">{ui.academyCard.skills}</p>
            <p className="mt-2">{course.skills.join(", ")}</p>
          </div>
        </div>

        <footer className="flex items-center gap-5 border-t border-border px-5 py-4 sm:px-6">
          <a
            href={course.certificateUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ui.certification.openCertificate(course.name, course.issuer)}
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3.5 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FileText size={15} aria-hidden />
            {ui.academyCard.certificatePdf}
          </a>
          {course.verifyUrl && (
            <a
              href={course.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ui.certification.verifyBadge(course.name)}
              className="inline-flex min-h-10 items-center gap-1 rounded text-sm font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {ui.academyCard.verifyCredly}
              <ArrowUpRight size={15} aria-hidden />
            </a>
          )}
        </footer>
      </div>
    </dialog>
  );
}

// A wall of equal tiles: badge, area and name. Opening one never moves the page,
// and a new course is just one more tile.
export function AcademyShelf({ courses }: { courses: AcademyCourse[] }) {
  const { ui } = useContent();
  const dialogs = useRef(new Map<string, HTMLDialogElement | null>());
  const ordered = COURSE_TOPICS.flatMap((topic) => courses.filter((c) => c.topic === topic));
  // Four across only when that leaves no nearly empty last row.
  const fourAcross = courses.length === 4 || courses.length > 6;

  return (
    <motion.ul
      variants={stagger(0.06)}
      className={`grid gap-3 sm:gap-4 ${
        fourAcross ? "sm:grid-cols-2 md:grid-cols-4" : "sm:grid-cols-3"
      }`}
    >
      {ordered.map((course) => (
        <motion.li key={course.slug} variants={reveal}>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => dialogs.current.get(course.slug)?.showModal()}
            className="group flex h-full w-full items-center gap-4 rounded-2xl border border-border bg-panel p-3.5 text-left transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-col sm:gap-0 sm:px-4 sm:pb-6 sm:pt-8 sm:text-center"
          >
            <Image
              src={course.image}
              alt=""
              width={BADGE_SIZE}
              height={BADGE_SIZE}
              sizes="(min-width: 640px) 128px, 64px"
              className="h-auto w-16 shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 sm:w-32"
            />
            <span className="min-w-0 flex-1 sm:mt-6">
              <span className="block text-xs text-fg-muted">
                {ui.academyCard.topics[course.topic]}
              </span>
              <span className="mt-1 block text-balance font-display text-base font-semibold leading-snug text-fg">
                {course.name}
              </span>
            </span>
            <ChevronRight size={18} aria-hidden className="shrink-0 text-fg-muted sm:hidden" />
          </button>
          <CourseDialog
            course={course}
            dialogRef={(node) => {
              dialogs.current.set(course.slug, node);
            }}
          />
        </motion.li>
      ))}
    </motion.ul>
  );
}
