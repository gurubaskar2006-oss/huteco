"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { COMPANY_INFO } from "@/config/company";

export function AboutSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="border-t border-white/10 bg-[#101110] py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Copy Column */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="flex items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
                About HUTECO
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
              Built on precision.
              <br />
              Designed for lasting value.
            </h2>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-[#B5B8B2]">
              <p>
                {COMPANY_INFO.legalName} is a civil engineering, construction,
                and architectural development firm headquartered in Dindigul,
                Tamil Nadu. We approach every structure as a balance of
                disciplined engineering, functional spatial planning, and calm
                material craft.
              </p>
              <p>
                Our philosophy centres on practical execution—translating
                clear 2D planning, structural drawings, and MEP coordination into
                durable residential and commercial environments. Rather than
                treating design and site execution separately, we align
                estimation, material supply, and supervision under a single
                accountable workflow.
              </p>
              <p>
                Whether delivering a turnkey residence, commercial development,
                renovation, or structural valuation, our commitment remains
                consistent: transparent specifications, reliable workmanship,
                and buildings that age gracefully alongside their natural
                surroundings.
              </p>
            </div>
          </motion.div>

          {/* Architectural Courtyard Image Column with Mask Reveal */}
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, clipPath: "inset(10% 0% 10% 0% round 24px)" }
            }
            whileInView={{
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0% round 24px)",
            }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-[#1B1D1B] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]">
              <Image
                src="/images/about-courtyard.jpg"
                alt="Minimalist concrete and glass architectural courtyard with natural trees and filtered daylight"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-5 bottom-5 rounded-2xl glass-dark p-4 sm:p-5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#DCE5D9]">
                  Execution Discipline
                </p>
                <p className="mt-1 text-sm text-white/90">
                  Integrating structural integrity, natural light, and greenery
                  into every built environment.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
