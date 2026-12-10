"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Building2,
  Compass,
  Ruler,
  Layers,
  Calculator,
  ArrowUpRight,
} from "lucide-react";
import { SERVICE_GROUPS, ServiceGroup } from "@/config/services";

const ICON_MAP: Record<ServiceGroup["iconName"], typeof Building2> = {
  Building2,
  Compass,
  Ruler,
  Layers,
};

export function ServicesSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="services"
      className="overflow-hidden border-t border-white/10 bg-[#1B1D1B] py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-12 lg:flex-row lg:items-end"
        >
          <div>
            <div className="flex items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
                Capabilities & Scope
              </p>
              <motion.span
                initial={shouldReduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.15 }}
                className="h-px w-12 origin-left bg-[#7B927B]"
              />
            </div>
            <h2 className="mt-4 font-serif text-3xl font-normal leading-[1.15] text-white sm:text-5xl">
              Integrated building solutions.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-[#B5B8B2]">
            From initial site survey and architectural planning to civil
            execution, supervision, and core material supply, HUTECO structures
            every phase under clear engineering oversight.
          </p>
        </motion.div>

        {/* Zigzag Alternating Service Fields */}
        <div className="mt-16 grid gap-8 md:grid-cols-2">
          {SERVICE_GROUPS.map((group, idx) => {
            const Icon = ICON_MAP[group.iconName];
            const fromLeft = idx % 2 === 0;
            return (
              <motion.article
                key={group.id}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, x: fromLeft ? -32 : 32, y: 16 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.7,
                  delay: (idx % 2) * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/12 bg-[#232623] p-8 transition-colors duration-300 hover:border-[#7B927B]/60 hover:bg-[#282B28] hover:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] sm:p-10"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.18em] text-[#8A8D88]">
                      {group.code}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-[#101110] text-[#DCE5D9] transition-colors group-hover:bg-white group-hover:text-[#101110]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <h3 className="mt-6 font-serif text-2xl font-normal text-white sm:text-3xl">
                    {group.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#B5B8B2]">
                    {group.description}
                  </p>

                  <ul className="mt-7 grid grid-cols-1 gap-x-4 gap-y-2.5 border-t border-white/10 pt-6 sm:grid-cols-2">
                    {group.items.map((item, itemIdx) => (
                      <motion.li
                        key={item}
                        initial={
                          shouldReduceMotion
                            ? false
                            : {
                                opacity: 0,
                                x: itemIdx % 2 === 0 ? -10 : 10,
                              }
                        }
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.45,
                          delay: 0.15 + itemIdx * 0.04,
                        }}
                        className="flex items-start gap-2.5 text-sm text-white/90"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7B927B]" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Estimator Prompt Banner */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl glass-dark p-8 text-white sm:flex-row sm:items-center sm:p-10"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DCE5D9]">
              Interactive Estimation Tool
            </p>
            <h3 className="mt-2 font-serif text-2xl font-normal sm:text-3xl">
              Planning a residential or commercial build?
            </h3>
            <p className="mt-2 max-w-xl text-sm text-[#B5B8B2]">
              Use our step-by-step Building Cost Estimator for preliminary
              construction budgeting, material quantities, and a downloadable
              estimate summary.
            </p>
          </div>
          <Link
            href="/estimator"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#101110] transition-colors hover:bg-[#DCE5D9]"
          >
            <Calculator className="h-4 w-4 text-[#5B705B]" />
            <span>Open Cost Estimator</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
