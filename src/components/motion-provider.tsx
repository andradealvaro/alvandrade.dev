"use client";

import { MotionConfig } from "framer-motion";

// Honors the OS "reduce motion" setting for every framer-motion animation:
// transforms are skipped, opacity still fades so nothing pops in abruptly.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
