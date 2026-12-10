export interface ServiceGroup {
  id: string;
  code: string;
  title: string;
  description: string;
  iconName: "Building2" | "Compass" | "Ruler" | "Layers";
  items: string[];
}

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: "construction-development",
    code: "01",
    title: "Construction and Development",
    description:
      "End-to-end execution from structural foundations to finished spaces, managed with engineering discipline and site accountability.",
    iconName: "Building2",
    items: [
      "Turnkey Building Construction",
      "Residential Building Construction",
      "Commercial Building Construction",
      "Renovation",
      "Remodeling",
      "Waterproofing",
      "Civil Engineering",
      "Contract Real Estate",
    ],
  },
  {
    id: "architectural-design",
    code: "02",
    title: "Architectural and Design Services",
    description:
      "Spatial planning, structural coordination, and integrated building systems crafted for natural light, ventilation, and lasting utility.",
    iconName: "Compass",
    items: [
      "2D Planning",
      "3D Elevation Design",
      "Interior Design",
      "Structural Drawings",
      "Electrical Drawings",
      "MEP Solutions",
    ],
  },
  {
    id: "engineering-project",
    code: "03",
    title: "Engineering and Project Services",
    description:
      "Pre-construction feasibility, quantity surveying, regulatory documentation, and on-site supervision to keep builds transparent.",
    iconName: "Ruler",
    items: [
      "Digital Surveying",
      "Building Estimation",
      "Bill of Quantities (BOQ)",
      "Plan Approval Assistance",
      "Property Valuation",
      "Construction Supervision",
    ],
  },
  {
    id: "materials-supply",
    code: "04",
    title: "Materials and Supply",
    description:
      "Dependable sourcing and timely site delivery of core aggregates and essential construction materials.",
    iconName: "Layers",
    items: [
      "Sand Supply",
      "Gravel Supply",
      "Construction Materials Supply",
    ],
  },
];
