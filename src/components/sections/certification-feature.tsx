"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, FileText } from "lucide-react";
import type { Certification, CertificationTrack } from "@/data/resumeData";
import { EASE_OUT, reveal, stagger } from "@/lib/motion";
import { useTilt } from "../use-tilt";
import { useContent } from "@/i18n/locale-context";

const BADGE_SIZE = 1000;
const SWAP = { type: "spring", stiffness: 260, damping: 26 } as const;

// A band of light crosses the badge once, when the card first comes into
// view. The mask stays put on the outer layer and only the light moves, so
// it follows the badge's rounded corner exactly.
function Sheen({ image }: { image: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        maskImage: `url(${image})`,
        WebkitMaskImage: `url(${image})`,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
      }}
    >
      <motion.span
        initial={{ x: "-110%" }}
        whileInView={{ x: "110%" }}
        viewport={{ once: true, margin: "-120px" }}
        transition={{ duration: 1.15, delay: 0.45, ease: EASE_OUT }}
        className="absolute inset-0 bg-[linear-gradient(105deg,transparent_38%,rgb(255_255_255/0.38)_50%,transparent_62%)]"
      />
    </span>
  );
}

// Where the badges behind the front one rest, in the order they are listed:
// fanned out up and to the left, like cards in hand.
const BACK_SLOTS = [
  { x: "-9%", y: "-7%", rotate: -8, scale: 0.9 },
  { x: "-1%", y: "-11%", rotate: 4, scale: 0.84 },
] as const;

// The badges sit on top of each other like cards in hand; the ones behind
// come forward when one of them, or its row in the list, is chosen.
function BadgeStack({
  track,
  front,
  onFront,
}: {
  track: CertificationTrack;
  front: string;
  onFront: (slug: string) => void;
}) {
  const tilt = useTilt(7, 6);
  const { ui } = useContent();
  const firstSlug = track.items[0].slug;

  return (
    <div className="[perspective:900px]" {...tilt.handlers}>
      <motion.div
        style={tilt.style}
        className="relative mx-auto aspect-square w-48 sm:w-52 md:w-full"
      >
        {track.items.map((cert) => {
          const isFront = cert.slug === front;
          const backIndex = track.items.filter((c) => c.slug !== front).indexOf(cert);
          const slot = BACK_SLOTS[Math.min(Math.max(backIndex, 0), BACK_SLOTS.length - 1)];
          return (
            <motion.button
              key={cert.slug}
              type="button"
              onClick={() => onFront(cert.slug)}
              tabIndex={isFront ? -1 : 0}
              aria-label={isFront ? undefined : ui.certification.showFront(cert.level)}
              aria-hidden={isFront || undefined}
              initial={false}
              animate={
                isFront
                  ? { x: "6%", y: "6%", rotate: 0, scale: 1, zIndex: 10 }
                  : { ...slot, zIndex: BACK_SLOTS.length - backIndex }
              }
              transition={SWAP}
              className={`absolute inset-[6%] block rounded-[4px_4px_22%_4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                isFront ? "cursor-default" : "cursor-pointer"
              }`}
            >
              <Image
                src={cert.image}
                alt={ui.certification.badgeAlt(cert.name, track.issuer, cert.earnedOn)}
                width={BADGE_SIZE}
                height={BADGE_SIZE}
                sizes="(min-width: 768px) 190px, 180px"
                className={`h-full w-full transition-[filter] duration-500 ${
                  isFront
                    ? "[filter:drop-shadow(0_22px_30px_rgb(0_0_0/0.4))]"
                    : "[filter:brightness(0.72)_drop-shadow(0_10px_16px_rgb(0_0_0/0.3))]"
                }`}
              />
              {!tilt.reduce && cert.slug === firstSlug && <Sheen image={cert.image} />}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

function CertRow({
  cert,
  issuer,
  active,
  onActivate,
}: {
  cert: Certification;
  issuer: string;
  active: boolean;
  onActivate: () => void;
}) {
  const { ui } = useContent();
  return (
    <li
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onActivate();
      }}
    >
      {active && (
        <motion.span
          layoutId="certificacao-ativa"
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
          className="absolute inset-0 rounded-lg border border-accent/30 bg-accent-soft/40"
        />
      )}
      <div className="relative flex flex-col gap-2.5 rounded-lg p-2.5 sm:flex-row sm:items-center sm:gap-3.5">
        <button
          type="button"
          onClick={onActivate}
          aria-pressed={active}
          className="flex min-w-0 flex-1 items-center gap-3.5 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Image
            src={cert.image}
            alt=""
            width={BADGE_SIZE}
            height={BADGE_SIZE}
            sizes="40px"
            className="h-10 w-10 shrink-0"
          />
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-snug text-fg">
              {cert.name.replace(/^Fortinet /, "")}
            </span>
            <span className="mt-0.5 block text-xs text-fg-muted">
              {ui.certification.exam(cert.exam)}
            </span>
            <span className="mt-0.5 block text-xs text-fg-muted">
              {ui.certification.validity(cert.earnedOn, cert.validUntil)}
            </span>
          </span>
        </button>
        {/* On a phone the links go under the name, lined up with it. */}
        <div className="flex shrink-0 items-center gap-4 pl-[54px] sm:gap-3.5 sm:pl-0">
          <a
            href={cert.certificateUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ui.certification.openCertificate(cert.name, issuer)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FileText size={13} />
            {ui.certification.certificate}
          </a>
          <a
            href={cert.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ui.certification.verifyBadge(cert.name)}
            className="group inline-flex shrink-0 items-center gap-1 rounded text-xs font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Credly
            <ArrowUpRight
              size={13}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </li>
  );
}

export function CertificationFeature({ track }: { track: CertificationTrack }) {
  const [front, setFront] = useState(track.items[0].slug);
  // The long exam write-up stays folded: most readers only need the badges.
  const [detalhes, setDetalhes] = useState(false);
  const { ui } = useContent();

  return (
    <motion.article
      variants={reveal}
      aria-labelledby={`cert-${track.slug}`}
      className="relative overflow-hidden rounded-2xl border border-border bg-panel"
    >
      {/* Teal-blue wash taken from the badges, kept behind them only. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#1f8fa3]/15 blur-3xl"
      />

      <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[208px_1fr] md:gap-10">
        <BadgeStack track={track} front={front} onFront={setFront} />

        <motion.div variants={stagger(0.06, 0.1)} className="min-w-0">
          <motion.p variants={reveal} className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft/60 px-2.5 py-1 font-medium text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {ui.certification.active}
            </span>
          </motion.p>

          <motion.h3
            variants={reveal}
            id={`cert-${track.slug}`}
            className="mt-4 text-balance font-display text-2xl font-bold leading-tight tracking-tight text-fg sm:text-[1.7rem]"
          >
            {track.name}
          </motion.h3>
          <motion.p variants={reveal} className="mt-1 text-sm font-medium text-fg-muted">
            {track.issuer}
          </motion.p>

          <motion.p variants={reveal} className="mt-4 max-w-prose text-sm leading-relaxed text-fg-muted">
            {track.summary}
          </motion.p>

          <motion.ul
            variants={reveal}
            aria-label={ui.certification.listLabel}
            className="-mx-2.5 mt-5 space-y-1 border-t border-border pt-4"
          >
            {track.items.map((cert) => (
              <CertRow
                key={cert.slug}
                cert={cert}
                issuer={track.issuer}
                active={cert.slug === front}
                onActivate={() => setFront(cert.slug)}
              />
            ))}
          </motion.ul>

          <motion.a
            variants={reveal}
            href={track.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 inline-flex items-center gap-1 rounded text-xs font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            {ui.certification.verifyFortinet}
            <ArrowUpRight
              size={13}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </motion.a>
        </motion.div>
      </div>

      <div className="relative border-t border-border">
        <button
          type="button"
          onClick={() => setDetalhes((v) => !v)}
          aria-expanded={detalhes}
          aria-controls={`detalhes-${track.slug}`}
          className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left text-sm font-medium text-fg transition-colors hover:bg-bg-subtle/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-8"
        >
          {detalhes ? ui.certification.hideDetails : ui.certification.showDetails}
          <ChevronDown
            size={16}
            aria-hidden
            className={`shrink-0 text-accent transition-transform duration-300 ${detalhes ? "rotate-180" : ""}`}
          />
        </button>

        <AnimatePresence initial={false}>
          {detalhes && (
            <motion.div
              id={`detalhes-${track.slug}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="bg-bg-subtle/40 px-6 pb-7 pt-2 sm:px-8">
                <div className="grid gap-8 md:grid-cols-2 md:gap-10">
                  <div>
                    <h4 className="font-display text-sm font-semibold text-fg">{ui.certification.covered}</h4>
                    {track.covered.split("\n\n").map((paragraph) => (
                      <p key={paragraph} className="mt-2.5 text-sm leading-relaxed text-fg-muted">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-semibold text-fg">
                      {ui.certification.applied}
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{track.applied}</p>
                  </div>
                </div>

                <p className="mt-7 border-t border-border pt-5 text-xs leading-relaxed text-fg-muted">
                  <span className="font-semibold text-fg">{ui.certification.skills}</span>
                  {track.skills.join(", ")}.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
