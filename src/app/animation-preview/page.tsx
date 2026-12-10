"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { ArrowLeft, Sparkles, Layers, Building2, Compass } from "lucide-react";

function ParallaxProjectBlock({
  number,
  title,
  category,
  desc,
  imageUrl,
  reverse = false,
}: {
  number: string;
  title: string;
  category: string;
  desc: string;
  imageUrl: string;
  reverse?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [-28, 28]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.0, 1.04]);

  return (
    <div
      ref={containerRef}
      className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
    >
      {/* Image with Scroll-Linked Parallax + Clip-Path Reveal */}
      <motion.div
        initial={
          shouldReduceMotion
            ? false
            : { opacity: 0, clipPath: "inset(12% 0% 12% 0% round 24px)" }
        }
        whileInView={{
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0% round 24px)",
        }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className={`relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-[#1B1D1B] lg:col-span-7 ${
          reverse ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <motion.div
          style={
            shouldReduceMotion ? undefined : { y: imageY, scale: imageScale }
          }
          className="relative h-full w-full"
        >
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />
        </motion.div>
        <div className="absolute left-5 top-5 rounded-full glass-dark px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-[#DCE5D9] uppercase">
          Scroll Parallax + Mask Reveal
        </div>
      </motion.div>

      {/* Staggered Text & Rule Draw */}
      <motion.div
        initial={
          shouldReduceMotion
            ? false
            : { opacity: 0, x: reverse ? -28 : 28 }
        }
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`lg:col-span-5 ${reverse ? "lg:order-1" : "lg:order-2"}`}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tracking-[0.18em] text-[#7B927B]">
            {number}
          </span>
          <motion.span
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="h-px w-12 origin-left bg-[#7B927B]"
          />
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#8A8D88]">
            {category}
          </span>
        </div>

        <h3 className="mt-5 font-serif text-3xl font-normal text-white sm:text-4xl">
          {title}
        </h3>
        <p className="mt-4 text-base leading-relaxed text-[#B5B8B2]">{desc}</p>
      </motion.div>
    </div>
  );
}

export default function AnimationPreviewPage() {
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);

  // 1. Global Scroll Progress Hairline
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  // 2. Hero Scroll Depth Effect
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], [0, 110]);
  const heroBgScale = useTransform(heroScroll, [0, 1], [1, 1.1]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, 50]);
  const heroTextOpacity = useTransform(heroScroll, [0, 0.75], [1, 0]);

  return (
    <div className="min-h-screen bg-[#101110] text-white">
      {/* Top Architectural Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: shouldReduceMotion ? 0 : smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#7B927B] via-[#DCE5D9] to-white"
      />

      {/* Preview Header */}
      <div className="sticky top-0 z-40 border-b border-white/10 bg-[#101110]/80 px-6 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 text-[#7B927B]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
                Scroll Animation Preview
              </p>
              <p className="text-xs text-[#B5B8B2]">
                Scroll down to test Hero depth parallax, mask reveals, rule
                draws & staggered cards
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </Link>
        </div>
      </div>

      {/* DEMO 1: HERO SCROLL PARALLAX */}
      <section
        ref={heroRef}
        className="relative flex min-h-[88vh] items-end overflow-hidden border-b border-white/10 pb-20 pt-24"
      >
        <motion.div
          style={
            shouldReduceMotion ? undefined : { y: heroBgY, scale: heroBgScale }
          }
          className="absolute inset-0"
        >
          <Image
            src="/images/hero-architecture.jpg"
            alt="Hero scroll depth preview"
            fill
            priority
            className="object-cover opacity-80"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#101110] via-[#101110]/55 to-[#101110]/30" />

        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { y: heroTextY, opacity: heroTextOpacity }
          }
          className="relative z-10 mx-auto w-full max-w-7xl px-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full glass-dark px-4 py-1.5 text-xs uppercase tracking-[0.16em] text-[#DCE5D9]">
            01 / Scroll Depth Parallax Hero
          </span>
          <h1 className="mt-5 font-serif text-4xl leading-[1.08] text-white sm:text-6xl">
            Scroll down to see
            <br />
            architectural motion.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            Notice the hairline progress bar at the top, the subtle camera push
            on the background photography, and the calm upward fade of the hero
            copy.
          </p>
        </motion.div>
      </section>

      {/* DEMO 2: STAGGERED GLASS CARDS */}
      <section className="border-b border-white/10 bg-[#1B1D1B] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
              02 / Staggered Glassmorphic Reveals
            </p>
            <h2 className="mt-3 font-serif text-3xl text-white sm:text-5xl">
              Sequential elevation on scroll.
            </h2>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Building2,
                title: "Civil Execution",
                desc: "Cards enter sequentially with a 90ms stagger and lift gently on hover.",
              },
              {
                icon: Compass,
                title: "Spatial Planning",
                desc: "Restrained easing (cubic-bezier 0.22, 1, 0.36, 1) avoids bouncy templates.",
              },
              {
                icon: Layers,
                title: "Material Craft",
                desc: "Respects prefers-reduced-motion automatically for accessibility.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, y: 26 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  className="rounded-3xl glass-dark p-7 transition-colors hover:border-[#7B927B]/50"
                >
                  <Icon className="h-5 w-5 text-[#DCE5D9]" />
                  <h3 className="mt-4 font-serif text-2xl text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#B5B8B2]">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DEMO 3: MASK REVEAL + PARALLAX ZIGZAG */}
      <section className="bg-[#101110] px-6 py-28">
        <div className="mx-auto max-w-7xl space-y-28">
          <ParallaxProjectBlock
            number="01"
            category="Residential Architecture"
            title="Mask-wipe & scroll parallax"
            desc="As you scroll past this section, the architectural image unmasks cleanly and glides vertically within its frame for tactile depth."
            imageUrl="/images/project-residential.jpg"
          />
          <ParallaxProjectBlock
            number="02"
            category="Architectural Courtyard"
            title="Alternating horizontal flow"
            desc="The rule line draws from left to right while the typography slides gently into place—clean, calm, and purposeful."
            imageUrl="/images/about-courtyard.jpg"
            reverse
          />
        </div>
      </section>
    </div>
  );
}
