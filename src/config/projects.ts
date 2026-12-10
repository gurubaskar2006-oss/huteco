export interface PortfolioConcept {
  id: string;
  number: string;
  label: string;
  title: string;
  category: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
  isDemo: boolean;
  location?: string | null;
}

/**
 * Central replaceable portfolio data.
 * Note: Items with `isDemo: true` are architectural concept placeholders.
 * Verified HUTECO projects published via the Admin Dashboard are fetched from Supabase
 * and replace or supplement these demo concepts without changing the layout.
 */
export const DEMO_PORTFOLIO_CONCEPTS: PortfolioConcept[] = [
  {
    id: "concept-residential",
    number: "01",
    label: "Architectural Concept — Demo Showcase",
    title: "Residential Architecture",
    category: "Residential Architecture",
    description:
      "Two-storey contemporary residence integrating cantilevered garden terraces, cross-ventilated living volumes, and shaded outdoor courtyards.",
    highlights: [
      "Passive daylighting & natural cross-ventilation",
      "Landscaped perimeter and garden-facing balconies",
      "Turnkey structural and finishing coordination",
    ],
    imageUrl: "/images/project-residential.jpg",
    imageAlt: "Contemporary residential architecture surrounded by mature trees and landscaped greenery",
    isDemo: true,
    location: null,
  },
  {
    id: "concept-commercial",
    number: "02",
    label: "Architectural Concept — Demo Showcase",
    title: "Commercial Architecture",
    category: "Commercial Architecture",
    description:
      "Modern commercial building concept combining high-efficiency glazed facades, vertical living green walls, and durable stone-clad public plazas.",
    highlights: [
      "Integrated MEP and electrical planning",
      "Low-maintenance architectural envelope",
      "Landscaped pedestrian arrival court",
    ],
    imageUrl: "/images/project-commercial.svg",
    imageAlt: "Modern commercial building featuring glass facade, vertical green wall, and landscaped plaza",
    isDemo: true,
    location: null,
  },
  {
    id: "concept-modern",
    number: "03",
    label: "Architectural Concept — Demo Showcase",
    title: "Modern Building Concept",
    category: "Modern Building Concept",
    description:
      "Multi-level structural concept balancing clean concrete planes, recessed green balconies, and sheltered terraces for lasting environmental comfort.",
    highlights: [
      "Precision civil and structural engineering",
      "Waterproofing and thermal shading details",
      "Balanced indoor-outdoor spatial flow",
    ],
    imageUrl: "/images/project-modern.svg",
    imageAlt: "Modern multi-storey building concept with concrete geometry and recessed garden terraces",
    isDemo: true,
    location: null,
  },
  {
    id: "concept-interior",
    number: "04",
    label: "Architectural Concept — Demo Showcase",
    title: "Interior Design Concept",
    category: "Interior Design Concept",
    description:
      "Calm, tactile interior architecture pairing natural stone surfaces, warm neutral plaster, and floor-to-ceiling openings onto a private green courtyard.",
    highlights: [
      "Bespoke 2D spatial planning & 3D elevation",
      "Material selection for durability and calm",
      "Seamless visual connection to natural greenery",
    ],
    imageUrl: "/images/project-interior.svg",
    imageAlt: "Minimalist luxury interior opening onto a lush green garden courtyard",
    isDemo: true,
    location: null,
  },
];
