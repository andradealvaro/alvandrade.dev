"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, FileText } from "lucide-react";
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

function CopyNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("[Certificacao] copiar número de validação:", error);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Número de validação copiado" : `Copiar o número de validação ${value}`}
      className="group inline-flex items-center gap-2 rounded-md font-mono text-sm font-semibold text-fg transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      {value}
      <span className="relative inline-flex h-4 w-4 items-center justify-center text-fg-muted group-hover:text-accent">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "ok" : "copy"}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.16 }}
            className={`absolute inset-0 inline-flex items-center justify-center ${copied ? "text-accent" : ""}`}
          >
            {copied ? <Check size={14} strokeWidth={2.5} /> : <Copy size={13} />}
          </motion.span>
        </AnimatePresence>
      </span>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copiado" : ""}
      </span>
    </button>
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
            <span className="text-fg-muted">Certificação com prova</span>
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
            className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-[auto_auto_1fr]"
          >
            <div>
              <dt className="text-xs text-fg-muted">Conquistada em</dt>
              <dd className="mt-1 text-sm font-semibold text-fg">{cert.earnedOn}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">Válida até</dt>
              <dd className="mt-1 text-sm font-semibold text-fg">{cert.validUntil}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-xs text-fg-muted">Número de validação</dt>
              <dd className="mt-1">
                <CopyNumber value={cert.validationNumber} />
              </dd>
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
          <motion.p variants={reveal} className="mt-3 text-xs text-fg-muted">
            Na página da Fortinet, informe o número de validação.
          </motion.p>
        </motion.div>
      </div>

      <motion.div
        variants={reveal}
        className="relative border-t border-border bg-bg-subtle/50 px-6 py-5 sm:px-8"
      >
        <h4 className="text-xs font-semibold text-fg">O que a prova cobriu</h4>
        <motion.ul variants={stagger(0.035, 0.15)} className="mt-3 flex flex-wrap gap-2">
          {cert.topics.map((topic) => (
            <motion.li
              key={topic}
              variants={reveal}
              className="rounded-md border border-border bg-panel px-2.5 py-1 text-xs text-fg-muted"
            >
              {topic}
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </motion.article>
  );
}
