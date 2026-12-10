"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowRight, Calculator, Building2, Compass, Layers } from "lucide-react";

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 95]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative flex min-h-screen w-full items-end overflow-hidden bg-[#101110] pt-28 pb-14 sm:pb-20"
    >
      {/* Full-bleed architectural imagery with scroll-linked depth */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0"
      >
        <Image
          src="/images/hero-architecture.jpg"
          alt="Modern architectural residence surrounded by landscaped greenery and mature trees"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-80"
        />
      </motion.div>

      {/* Deep black & charcoal gradient scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#101110] via-[#101110]/55 to-[#101110]/45" />

      <motion.div
        style={
          shouldReduceMotion ? undefined : { y: contentY, opacity: contentOpacity }
        }
        className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full glass-dark px-4 py-1.5 text-xs font-medium tracking-[0.16em] text-[#DCE5D9] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7B927B]" />
            <span>Dindigul, Tamil Nadu — Architecture & Civil Engineering</span>
          </div>

          <h1 className="font-serif text-4xl font-normal leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Building spaces.
            <br />
            Growing possibilities.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            HUTECO Infrastructure Development delivers construction,
            architectural design, engineering, and building solutions designed
            around quality, functionality, and lasting value.
          </p>

          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              href="/#projects"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#101110] transition-transform duration-200 hover:scale-[1.01] hover:bg-[#DCE5D9]"
            >
              <span>Explore Projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/estimator"
              className="inline-flex items-center justify-center gap-2.5 rounded-full glass-dark px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
            >
              <Calculator className="h-4 w-4 text-[#DCE5D9]" />
              <span>Calculate Construction Cost</span>
            </Link>
          </div>
        </motion.div>

        {/* Detailed iOS Smoked Glass Highlights */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Building2,
              title: "Turnkey Execution",
              desc: "Residential & commercial civil engineering with site accountability.",
            },
            {
              icon: Compass,
              title: "Architectural Design",
              desc: "2D planning, 3D elevation, structural drawings, and MEP coordination.",
            },
            {
              icon: Layers,
              title: "Cost Transparency",
              desc: "Interactive budgeting estimator with itemised PDF breakdown.",
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.15 + idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="rounded-2xl glass-dark p-5 transition-colors hover:border-[#7B927B]/50"
              >
                <Icon className="h-5 w-5 text-[#DCE5D9]" />
                <p className="mt-3 text-sm font-semibold text-white">
                  {card.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/70">
                  {card.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
