import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calculator, Layers, Building2, Compass } from "lucide-react";

export default function DesignPreviewPage() {
  return (
    <div className="min-h-screen bg-[#101110] text-white">
      {/* Top Preview Banner */}
      <div className="border-b border-white/10 bg-[#1B1D1B] px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7B927B]">
              Visual Direction Demo — Before Full Implementation
            </p>
            <h1 className="mt-0.5 text-sm font-medium text-white">
              HUTECO Monochrome Dark + Architectural Grey + Detailed iOS Glassmorphism
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/20"
          >
            Back to Current Site
          </Link>
        </div>
      </div>

      {/* 1. FLOATING PILL GLASS NAVBAR DEMO */}
      <section className="relative overflow-hidden border-b border-white/10 px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A8D88]">
            01 / Detailed Floating Glass Navigation (No Text Bleed)
          </p>
          <p className="mt-2 max-w-2xl text-sm text-[#8A8D88]">
            Instead of a full-width washed-out bar, a floating dark smoked-glass
            pill with a crisp 1px specular rim and deep backdrop blur keeps the
            header razor-sharp over both photography and dark/light sections.
          </p>

          <div className="mt-8 rounded-3xl border border-white/10 bg-[#1B1D1B] p-6 sm:p-10">
            <div
              className="mx-auto flex max-w-5xl items-center justify-between rounded-full px-6 py-3.5"
              style={{
                background:
                  "linear-gradient(135deg, rgba(27,29,27,0.82) 0%, rgba(16,17,16,0.72) 100%)",
                backdropFilter: "blur(24px) saturate(180%)",
                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow:
                  "0 20px 50px -12px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.22)",
              }}
            >
              <div>
                <span className="text-base font-semibold tracking-[0.22em] text-white">
                  HUTECO
                </span>
              </div>
              <div className="hidden items-center gap-7 text-xs font-medium tracking-wide text-white/80 md:flex">
                <span className="text-white">Home</span>
                <span>About</span>
                <span>Services</span>
                <span>Projects</span>
                <span>Contact</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#101110]">
                <Calculator className="h-3.5 w-3.5 text-[#5B705B]" />
                <span>Cost Estimator</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BLACK & ARCHITECTURAL GREY CONTRAST + LAYERED GLASS CARDS */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#101110] px-6 py-20">
        {/* Subtle ambient architectural glow */}
        <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-[#7B927B]/10 blur-[120px]" />

        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
            02 / Deep Black (#101110) & Charcoal (#1B1D1B) Surface Hierarchy
          </p>
          <h2 className="mt-3 font-serif text-3xl font-normal text-white sm:text-5xl">
            High-contrast monochrome architecture.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8A8D88]">
            Alternating deep black (`#101110`), architectural charcoal (`#1B1D1B`),
            and cool stone grey (`#242724` / `#E8E9E4`) makes the monochrome
            palette unmistakable while greenery-rich photography provides calm
            natural contrast.
          </p>

          {/* Layered Glass Cards over Architectural Image */}
          <div className="relative mt-12 overflow-hidden rounded-3xl border border-white/15">
            <div className="relative h-[460px] w-full">
              <Image
                src="/images/hero-architecture.jpg"
                alt="Architectural preview with greenery"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#101110]/90 via-[#101110]/55 to-transparent" />

              <div className="relative z-10 flex h-full flex-col justify-between p-8 sm:p-12">
                <div className="max-w-lg">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] uppercase tracking-[0.16em] text-[#DCE5D9] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7B927B]" />
                    <span>Detailed iOS Smoked Glass</span>
                  </span>
                  <h3 className="mt-5 font-serif text-3xl text-white sm:text-4xl">
                    Building spaces.
                    <br />
                    Growing possibilities.
                  </h3>
                </div>

                {/* 3 Detailed Glassmorphic Feature Pills */}
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    {
                      icon: Building2,
                      title: "Turnkey Execution",
                      desc: "Residential & commercial civil engineering.",
                    },
                    {
                      icon: Compass,
                      title: "2D & 3D Design",
                      desc: "Architectural planning, structural & MEP.",
                    },
                    {
                      icon: Layers,
                      title: "Cost Transparency",
                      desc: "Interactive estimator with itemised PDF.",
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={card.title}
                        className="rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-0.5"
                        style={{
                          background:
                            "linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)",
                          backdropFilter: "blur(24px) saturate(160%)",
                          WebkitBackdropFilter: "blur(24px) saturate(160%)",
                          border: "1px solid rgba(255,255,255,0.18)",
                          boxShadow:
                            "0 16px 40px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.28)",
                        }}
                      >
                        <Icon className="h-5 w-5 text-[#DCE5D9]" />
                        <p className="mt-3 text-sm font-semibold text-white">
                          {card.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-white/75">
                          {card.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ARCHITECTURAL GREY SECTION PREVIEW */}
      <section className="bg-[#1B1D1B] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-[#232623] p-8 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A8D88]">
                03 / Charcoal & Stone Grey Rhythm
              </p>
              <h3 className="mt-3 font-serif text-3xl text-white">
                Balanced dark & light sections
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#B5B8B2]">
                By alternating Deep Black (`#101110`), Charcoal Grey (`#1B1D1B`),
                and Architectural Stone (`#EAEBE6`), the site feels unmistakably
                black, grey, and white—with detailed frosted glass cards that have
                real depth, crisp borders, and readable contrast.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="h-8 w-8 rounded-full border border-white/20 bg-[#101110]" title="#101110 Deep Black" />
                <span className="h-8 w-8 rounded-full border border-white/20 bg-[#1B1D1B]" title="#1B1D1B Charcoal" />
                <span className="h-8 w-8 rounded-full border border-white/20 bg-[#2C302C]" title="#2C302C Architectural Grey" />
                <span className="h-8 w-8 rounded-full border border-white/20 bg-[#8A8D88]" title="#8A8D88 Neutral Grey" />
                <span className="h-8 w-8 rounded-full border border-white/20 bg-[#F5F5F2]" title="#F5F5F2 Stone White" />
                <span className="h-8 w-8 rounded-full border border-white/20 bg-[#7B927B]" title="#7B927B Muted Green" />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#101110] p-8 sm:p-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
                  Ready to apply?
                </p>
                <h3 className="mt-3 font-serif text-3xl text-white">
                  Confirm if you like this direction
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8A8D88]">
                  If you approve this Black + Charcoal Grey + Detailed
                  Glassmorphism look, tell me and I will apply it across the
                  Navbar, Hero, About, Services, Projects, Contact, and
                  Estimator.
                </p>
              </div>
              <div className="mt-8">
                <Link
                  href="/estimator"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#101110] transition hover:bg-[#DCE5D9]"
                >
                  <span>Open Cost Estimator</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
