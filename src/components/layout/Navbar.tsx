"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Calculator, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { COMPANY_INFO } from "@/config/company";

const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/#projects" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-full px-5 py-3 transition-all duration-300 sm:px-7 ${
          scrolled
            ? "glass-nav"
            : "bg-[#101110]/45 backdrop-blur-md border border-white/15"
        }`}
      >
        <Link
          href="/#home"
          className="group flex flex-col"
          aria-label={COMPANY_INFO.legalName}
        >
          <span className="text-base font-semibold tracking-[0.22em] text-white sm:text-lg">
            {COMPANY_INFO.brandName}
          </span>
          <span className="text-[9px] tracking-[0.14em] text-white/70 uppercase sm:text-[10px]">
            Infrastructure Development Pvt. Ltd.
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium tracking-wide text-white/80 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/estimator"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#101110] shadow-sm transition-all duration-200 hover:bg-[#DCE5D9]"
          >
            <Calculator className="h-4 w-4 text-[#5B705B]" />
            <span>Building Cost Estimator</span>
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 p-2.5 text-white backdrop-blur-md transition-colors hover:bg-white/20 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-3 max-w-7xl rounded-3xl glass-dark p-5 lg:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#8A8D88]" />
                </Link>
              ))}
              <div className="mt-2 border-t border-white/15 pt-3">
                <Link
                  href="/estimator"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#101110]"
                >
                  <Calculator className="h-4 w-4 text-[#5B705B]" />
                  <span>Building Cost Estimator</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
