"use client";

import { useMemo, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useContent } from "@/i18n/locale-context";
import { reveal, stagger } from "@/lib/motion";
import { CountUp } from "../count-up";
import { useTypewriter } from "../use-typewriter";
import { SnakeCanvas } from "./snake-canvas";

const LEAD_S = 0.15;
const STEP_S = 0.11;

// Plays as one sequence after the boot overlay: the command types itself,
// then each line of output lands in order and its number counts up.
export function HeroTerminal({ startDelayMs }: { startDelayMs: number }) {
  const { productionSnapshot, ui } = useContent();
  const COMMAND = useMemo(() => [`${productionSnapshot.system} --status`], [productionSnapshot.system]);
  const command = useTypewriter({
    words: COMMAND,
    typingSpeed: 38,
    pauseDuration: 120,
    startDelayMs,
  });
  const typed = command.text === COMMAND[0];
  // On phones the terminal sits below the fold: hold the output until it is
  // actually on screen so the count-up is seen instead of finishing unseen.
  const outputRef = useRef<HTMLDivElement>(null);
  const outputVisible = useInView(outputRef, { once: true, margin: "-40px" });
  const play = typed && outputVisible;

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-panel/90 shadow-2xl backdrop-blur">
      <div className="flex items-center gap-1.5 border-b border-border bg-bg-subtle px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        <span className="ml-2 font-mono text-[11px] text-fg-muted">
          {productionSnapshot.system} — {ui.heroTerminal.production}
        </span>
      </div>

      <div className="p-4 font-mono text-[11px] leading-relaxed">
        <p className="text-fg-muted">
          <span className="text-accent">$</span> {command.text}
          {!typed && <span className="blinking-cursor">▍</span>}
          <span className="sr-only">{COMMAND[0]}</span>
        </p>

        <motion.div
          ref={outputRef}
          initial="hidden"
          animate={play ? "show" : "hidden"}
          variants={stagger(STEP_S, LEAD_S)}
          className="mt-3"
        >
          <dl className="space-y-2">
            {productionSnapshot.rows.map((row, i) => (
              <motion.div
                key={row.label}
                variants={reveal}
                className="flex items-baseline justify-between gap-3"
              >
                <dt className="text-fg-muted">{row.label}</dt>
                <dd className="font-display text-lg font-semibold leading-none text-accent">
                  <CountUp value={row.value} start={play} delay={LEAD_S + i * STEP_S} />
                </dd>
              </motion.div>
            ))}
            <motion.div variants={reveal} className="flex items-baseline justify-between gap-3">
              <dt className="text-fg-muted">{ui.heroTerminal.since}</dt>
              <dd className="font-display text-lg font-semibold leading-none text-accent">
                {productionSnapshot.since}
              </dd>
            </motion.div>
          </dl>
          <motion.p variants={reveal} className="pt-3 text-[10px] text-fg-muted/80">
            # {productionSnapshot.recordedOn}
          </motion.p>
        </motion.div>

        <div className="mt-4 border-t border-border pt-3">
          <SnakeCanvas />
        </div>
      </div>
    </div>
  );
}
