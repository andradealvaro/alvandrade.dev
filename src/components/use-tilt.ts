"use client";

import type { PointerEvent } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

const SPRING = { stiffness: 180, damping: 22, mass: 0.6 };

// A card that leans slightly toward the mouse pointer, like one held in hand.
// Touch and "reduce motion" keep it flat.
export function useTilt(maxY = 5, maxX = 4) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-maxY, maxY]), SPRING);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [maxX, -maxX]), SPRING);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function onPointerLeave() {
    px.set(0);
    py.set(0);
  }

  return {
    reduce,
    handlers: { onPointerMove, onPointerLeave },
    style: reduce ? undefined : { rotateX, rotateY },
  };
}
