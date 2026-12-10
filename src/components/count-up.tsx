"use client";

import { useEffect, useMemo, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import { useContent } from "@/i18n/locale-context";

interface CountUpProps {
  value: number;
  /** Counting starts the first time this turns true. */
  start: boolean;
  duration?: number;
  /** Seconds to wait after `start` before counting. */
  delay?: number;
  className?: string;
}

// The final number is what the server renders (readable without JS and by
// crawlers). On the client it rewinds to 0 and counts up once `start` flips,
// writing straight to the DOM so no React re-render happens per frame.
export function CountUp({ value, start, duration = 1.4, delay = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { ui } = useContent();
  const format = useMemo(
    () => new Intl.NumberFormat(ui.htmlLang, { maximumFractionDigits: 0 }),
    [ui.htmlLang],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (!start) {
      el.textContent = format.format(0);
      return;
    }
    const controls = animate(0, value, {
      duration,
      delay,
      ease: EASE_OUT,
      onUpdate: (v) => {
        el.textContent = format.format(v);
      },
    });
    return () => {
      controls.stop();
      el.textContent = format.format(value);
    };
  }, [start, value, duration, delay, reduce, format]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {format.format(value)}
    </span>
  );
}
