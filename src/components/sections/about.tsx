"use client";

import { motion } from "framer-motion";
import { useContent } from "@/i18n/locale-context";
import { EASE_OUT, inViewOnce, reveal, stagger } from "@/lib/motion";
import { SectionHeading } from "./section-heading";

const ROW_STEP = 0.12;

// The work as one stack, built from the network up to the screen. A single
// rail draws down through the layers as they land, then stays still.
export function About() {
  const { aboutLayers, aboutLead, ui } = useContent();
  return (
    <section id="sobre" className="border-b border-border">
      <div className="mx-auto max-w-4xl px-6 py-24">
        <SectionHeading eyebrow={ui.about.eyebrow} title={ui.about.title} />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(ROW_STEP)}
          className="mt-8"
        >
          <motion.p
            variants={reveal}
            className="max-w-2xl font-display text-lg font-medium leading-snug text-fg md:text-xl"
          >
            {aboutLead}
          </motion.p>

          <div className="relative mt-10">
            {/* Rail through the layer nodes. */}
            <motion.span
              aria-hidden
              variants={{
                hidden: { scaleY: 0 },
                show: {
                  scaleY: 1,
                  transition: { duration: ROW_STEP * aboutLayers.length + 0.5, ease: EASE_OUT },
                },
              }}
              className="absolute bottom-10 left-[5px] top-10 w-px origin-top bg-gradient-to-b from-accent/70 via-accent/40 to-accent/15"
            />

            <motion.ol variants={stagger(ROW_STEP, 0.1)} aria-label={ui.about.layersLabel}>
              {aboutLayers.map((layer) => (
                <motion.li
                  key={layer.key}
                  variants={reveal}
                  className="group relative flex gap-5 md:gap-6"
                >
                  <span
                    aria-hidden
                    className="relative z-10 mt-[1.85rem] h-[11px] w-[11px] shrink-0 rounded-full border-2 border-accent bg-bg transition-colors duration-300 group-hover:bg-accent md:mt-[2.15rem]"
                  />

                  <div className="min-w-0 flex-1 border-b border-border py-6 group-last:border-b-0 md:grid md:grid-cols-[80px_1fr_auto] md:items-baseline md:gap-x-6 md:py-7">
                    <p className="font-mono text-xs text-accent">{layer.key}</p>

                    <div className="mt-1.5 min-w-0 md:mt-0">
                      <h3 className="font-display text-base font-semibold text-fg">
                        {layer.title}
                      </h3>
                      <p className="mt-1 max-w-xl text-sm leading-relaxed text-fg-muted">
                        {layer.body}
                      </p>
                    </div>

                    <p className="mt-3 font-mono text-xs text-fg-muted transition-colors duration-300 group-hover:text-fg md:mt-0 md:whitespace-nowrap md:text-right">
                      {layer.evidence}
                    </p>
                  </div>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
