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
import { ArrowUpRight } from "lucide-react";
import { PortfolioConcept } from "@/config/projects";

interface ProjectsSectionProps {
  items: PortfolioConcept[];
}

function ZigzagProjectItem({
  project,
  index,
}: {
  project: PortfolioConcept;
  index: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const rowRef = useRef<HTMLElement>(null);
  const isEven = index % 2 === 1;

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [-24, 24]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.07, 1.0, 1.03]);

  return (
    <article
      ref={rowRef}
      className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
    >
      {/* Image Column with Clip-Path Reveal & Scroll Parallax */}
      <motion.div
        initial={
          shouldReduceMotion
            ? false
            : {
                opacity: 0,
                x: isEven ? 24 : -24,
                clipPath: "inset(10% 0% 10% 0% round 24px)",
              }
        }
        whileInView={{
          opacity: 1,
          x: 0,
          clipPath: "inset(0% 0% 0% 0% round 24px)",
        }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className={`lg:col-span-7 ${isEven ? "lg:order-2" : "lg:order-1"}`}
      >
        <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/12 bg-[#1B1D1B] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]">
          <motion.div
            style={
              shouldReduceMotion ? undefined : { y: imageY, scale: imageScale }
            }
            className="relative h-full w-full"
          >
            <Image
              src={project.imageUrl}
              alt={project.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </motion.div>
          <div className="absolute left-5 top-5 rounded-full glass-dark px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-[#DCE5D9] uppercase">
            {project.isDemo ? "Concept Preview" : "Verified Project"}
          </div>
        </div>
      </motion.div>

      {/* Content Column with Zigzag Entrance & Rule Draw */}
      <motion.div
        initial={
          shouldReduceMotion ? false : { opacity: 0, x: isEven ? -28 : 28 }
        }
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`lg:col-span-5 ${isEven ? "lg:order-1" : "lg:order-2"}`}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tracking-[0.18em] text-[#7B927B]">
            {project.number}
          </span>
          <motion.span
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="h-px w-10 origin-left bg-[#7B927B]"
          />
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#8A8D88]">
            {project.category}
          </span>
        </div>

        <h3 className="mt-5 font-serif text-3xl font-normal text-white sm:text-4xl">
          {project.title}
        </h3>

        {project.location && (
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#7B927B]">
            Location: {project.location}
          </p>
        )}

        <p className="mt-4 text-base leading-relaxed text-[#B5B8B2]">
          {project.description}
        </p>

        {project.highlights.length > 0 && (
          <ul className="mt-6 space-y-2 border-t border-white/10 pt-5">
            {project.highlights.map((hl) => (
              <li
                key={hl}
                className="flex items-center gap-2.5 text-sm text-white/85"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#7B927B]" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7">
          <Link
            href="/estimator"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-[#DCE5D9]"
          >
            <span>Estimate a similar build</span>
            <ArrowUpRight className="h-4 w-4 text-[#7B927B]" />
          </Link>
        </div>
      </motion.div>
    </article>
  );
}

export function ProjectsSection({ items }: ProjectsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const hasVerifiedProjects = items.some((p) => !p.isDemo);

  return (
    <section
      id="projects"
      className="overflow-hidden border-t border-white/10 bg-[#101110] py-24 text-white sm:py-32"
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
                {hasVerifiedProjects
                  ? "Selected Works"
                  : "Architectural Direction"}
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
              {hasVerifiedProjects
                ? "Verified HUTECO projects."
                : "Spaces shaped by context and greenery."}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-[#B5B8B2]">
            {hasVerifiedProjects
              ? "Published architectural and engineering works delivered by HUTECO Infrastructure Development Private Limited."
              : "Illustrative architectural concepts demonstrating our design vocabulary across residential, commercial, and interior environments. Verified HUTECO project case studies are published as they are cleared."}
          </p>
        </motion.div>

        {/* Alternating Zigzag Showcase */}
        <div className="mt-20 space-y-24 lg:space-y-32">
          {items.map((project, index) => (
            <ZigzagProjectItem key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
