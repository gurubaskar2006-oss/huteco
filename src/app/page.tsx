import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { DEMO_PORTFOLIO_CONCEPTS, PortfolioConcept } from "@/config/projects";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function loadPublishedProjects(): Promise<PortfolioConcept[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return DEMO_PORTFOLIO_CONCEPTS;

    const { data, error } = await supabase
      .from("projects")
      .select("id, title, category, description, location, image_urls, is_demo")
      .eq("published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return DEMO_PORTFOLIO_CONCEPTS;
    }

    return data.map((row, idx) => {
      const images = Array.isArray(row.image_urls) ? row.image_urls : [];
      return {
        id: row.id,
        number: String(idx + 1).padStart(2, "0"),
        label: row.is_demo ? "Architectural Concept" : "Verified HUTECO Project",
        title: row.title,
        category: row.category,
        description: row.description,
        highlights: [],
        imageUrl: images[0] || "/images/project-residential.jpg",
        imageAlt: row.title,
        isDemo: Boolean(row.is_demo),
        location: row.location,
      };
    });
  } catch {
    return DEMO_PORTFOLIO_CONCEPTS;
  }
}

export default async function HomePage() {
  const portfolioItems = await loadPublishedProjects();

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection items={portfolioItems} />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
