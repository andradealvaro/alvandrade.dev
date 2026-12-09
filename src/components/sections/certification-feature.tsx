"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import type { Certification } from "@/data/resumeData";
import { EASE_OUT, reveal, stagger } from "@/lib/motion";
import { useTilt } from "../use-tilt";

const BADGE_SIZE = 800;

// The badge leans toward the pointer and, once, a band of light crosses it
// when the card first comes into view. The light is masked by the badge's
// own alpha, so it follows the rounded corner exactly.
function Badge({ cert }: { cert: Certification }) {
  const tilt = useTilt(7, 6);

  return (
    <div className="[perspective:900px]" {...tilt.handlers}>
      <motion.div
        style={tilt.style}
        className="relative mx-auto w-40 sm:w-48 md:w-full"
      >
        <Image
          src={cert.image}
          alt={`Selo ${cert.name}, emitido pelo ${cert.issuer} em ${cert.earnedOn}`}
          width={BADGE_SIZE}
          height={BADGE_SIZE}
          sizes="(min-width: 768px) 208px, 192px"
          priority={false}
          className="h-auto w-full [filter:drop-shadow(0_22px_34px_rgb(0_0_0/0.35))]"
        />
        {!tilt.reduce && (
          // The mask stays put on the outer layer; only the light moves inside it.
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              maskImage: `url(${cert.image})`,
              WebkitMaskImage: `url(${cert.image})`,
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
        )}
      </motion.div>
    </div>
  );
}

export function CertificationFeature({ cert }: { cert: Certification }) {
  return (
    <motion.article
      variants={reveal}
      aria-labelledby={`cert-${cert.slug}`}
      className="relative overflow-hidden rounded-2xl border border-border bg-panel"
    >
      {/* Teal wash taken from the badge, kept behind it only. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#1f9ea3]/15 blur-3xl"
      />

      <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[208px_1fr] md:gap-10">
        <Badge cert={cert} />

        <motion.div variants={stagger(0.06, 0.1)} className="min-w-0">
          <motion.p variants={reveal} className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft/60 px-2.5 py-1 font-medium text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Ativa
            </span>
          </motion.p>

          <motion.h3
            variants={reveal}
            id={`cert-${cert.slug}`}
            className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight text-fg sm:text-[1.7rem]"
          >
            {cert.name}
          </motion.h3>
          <motion.p variants={reveal} className="mt-1 text-sm font-medium text-fg-muted">
            {cert.issuer}
          </motion.p>

          <motion.p variants={reveal} className="mt-4 max-w-prose text-sm leading-relaxed text-fg-muted">
            {cert.summary}
          </motion.p>

          <motion.dl
            variants={reveal}
            className="mt-6 flex gap-10 border-t border-border pt-5"
          >
            <div>
              <dt className="text-xs text-fg-muted">Conquistada em</dt>
              <dd className="mt-1 text-sm font-semibold text-fg">{cert.earnedOn}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">Válida até</dt>
              <dd className="mt-1 text-sm font-semibold text-fg">{cert.validUntil}</dd>
            </div>
          </motion.dl>

          <motion.div variants={reveal} className="mt-6 flex flex-wrap items-center gap-3">
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href={cert.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Verificar na Fortinet
              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </motion.a>
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href={cert.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <FileText size={15} />
              Ver certificado
            </motion.a>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        variants={stagger(0.08, 0.1)}
        className="relative grid gap-8 border-t border-border bg-bg-subtle/40 px-6 py-7 sm:px-8 md:grid-cols-2 md:gap-10"
      >
        <motion.div variants={reveal}>
          <h4 className="font-display text-sm font-semibold text-fg">O que a prova cobriu</h4>
          <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{cert.covered}</p>
        </motion.div>
        <motion.div variants={reveal}>
          <h4 className="font-display text-sm font-semibold text-fg">Como isso aparece no meu trabalho</h4>
          <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{cert.applied}</p>
        </motion.div>
      </motion.div>
    </motion.article>
  );
}
