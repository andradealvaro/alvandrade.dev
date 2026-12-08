import type { Transition, Variants } from "framer-motion";

// One curve and one entrance for the whole page, so every reveal reads as
// part of the same system: a short blur-fade upward, ending soft.
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const revealTransition: Transition = { duration: 0.55, ease: EASE_OUT };

export const reveal: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: revealTransition },
};

export const stagger = (step = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});

export const inViewOnce = { once: true, margin: "-80px" } as const;
