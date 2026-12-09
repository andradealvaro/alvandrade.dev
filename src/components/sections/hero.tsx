"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, Mail } from "lucide-react";
import { certifications, personal } from "@/data/resumeData";
import { EASE_OUT, reveal, stagger } from "@/lib/motion";
import { BOOT_REVEAL_DELAY_MS } from "../boot-sequence";
import { HeroTerminal } from "./hero-terminal";
import { useTypewriter } from "../use-typewriter";

// Hero mounts hidden behind the boot-sequence overlay, so every entrance
// animation here is offset to start right as that overlay begins fading —
// otherwise it'd finish invisibly underneath it.
const REVEAL_S = BOOT_REVEAL_DELAY_MS / 1000;

const ROLES = [
  ">_ Engenharia de Computação",
  ">_ Desenvolvimento full-stack",
  ">_ Tecnologia da Informação",
  ">_ :)",
];

const featuredCert = certifications[0];

export function Hero() {
  const role = useTypewriter({
    words: ROLES,
    loop: true,
    pauseDuration: 1400,
    startDelayMs: BOOT_REVEAL_DELAY_MS + 500,
  });
  const [firstName, ...restName] = personal.name.split(" ");
  const lastName = restName.join(" ");

  return (
    <section id="top" className="border-b border-border">
      <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-14 px-6 py-24 md:grid-cols-[1.1fr_0.9fr] md:py-28">
        <motion.div initial="hidden" animate="show" variants={stagger(0.07, REVEAL_S)}>
          <motion.p
            variants={reveal}
            className="mb-4 h-4 font-mono text-xs text-accent"
            aria-hidden
          >
            {role.text}
            <span className="blinking-cursor">▍</span>
          </motion.p>

          <motion.h1
            variants={reveal}
            className="font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl"
          >
            <span className="text-fg">{firstName} </span>
            <span className="text-accent">{lastName}</span>
          </motion.h1>

          <motion.p
            variants={reveal}
            className="mt-6 max-w-md font-display text-xl font-medium leading-snug text-fg md:text-[1.4rem]"
          >
            {personal.heroIntro}
          </motion.p>

          <motion.p
            variants={reveal}
            className="mt-4 max-w-md text-sm leading-relaxed text-fg-muted"
          >
            {personal.heroSub}
          </motion.p>

          <motion.ul variants={stagger(0.06)} className="mt-6 max-w-md space-y-3">
            {personal.heroPoints.map((point) => (
              <motion.li
                key={point.label}
                variants={reveal}
                className="flex gap-2.5 text-sm leading-relaxed"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span className="text-fg-muted">
                  <strong className="font-semibold text-fg">{point.label}.</strong>{" "}
                  {point.text}
                </span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div variants={reveal} className="mt-9 flex flex-wrap items-center gap-3">
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href="#projetos"
              className="group inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Ver projetos
              <ArrowDown
                size={15}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </motion.a>
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href={personal.email ? `mailto:${personal.email}` : "#contato"}
              className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Mail size={15} />
              Entrar em contato
            </motion.a>
          </motion.div>

          {featuredCert && (
            <motion.a
              variants={reveal}
              href="#cursos"
              className="group mt-7 inline-flex items-center gap-3 rounded-full border border-border bg-panel/70 py-1.5 pl-1.5 pr-4 text-xs backdrop-blur transition-colors hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image
                src={featuredCert.image}
                alt=""
                width={64}
                height={64}
                className="h-7 w-7 shrink-0"
              />
              <span className="text-fg-muted">
                <span className="font-semibold text-fg">Certificado Fortinet NSE 1</span>
                <span className="hidden sm:inline"> em Cybersecurity</span>
              </span>
              <ArrowDown
                size={13}
                className="text-fg-muted transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-accent"
              />
            </motion.a>
          )}

          <motion.p variants={reveal} className="mt-8 font-mono text-xs text-fg-muted">
            {personal.location}
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.97, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.7, delay: REVEAL_S + 0.15, ease: EASE_OUT }}
          className="relative mx-auto w-full max-w-[340px] before:absolute before:-bottom-3 before:-right-3 before:-z-10 before:h-full before:w-full before:rounded-xl before:border before:border-border before:bg-bg-subtle/90"
        >
          <HeroTerminal startDelayMs={BOOT_REVEAL_DELAY_MS + 650} />
        </motion.div>
      </div>
    </section>
  );
}
