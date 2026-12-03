export const studies = [
  {
    id: "A",
    slug: "particle-intelligence",
    title: "Particle Intelligence",
    subject: "Braided attractor",
    description: "A braided field of particles holds its shape, then releases into a cloud. Move the pointer to shift your view of the field.",
    method: "Parametric strands · GPU point morph",
  },
  {
    id: "B",
    slug: "computational-sculpture",
    title: "Computational Sculpture",
    subject: "Folded titanium",
    description: "Three fluted ribbons fold around a hollow axis. Slow deformation shifts the highlights across the titanium surface.",
    method: "Parametric surfaces · GLSL lighting",
  },
  {
    id: "C",
    slug: "digital-terrain",
    title: "Digital Terrain",
    subject: "Tidal relief",
    description: "An oblique survey of a moving ridge system. Cyan contours give way to fog as the ground recedes.",
    method: "Procedural heightfield · Analytic fog",
  },
] as const;

export type Study = (typeof studies)[number];
export type Quality = keyof typeof qualities;

export const qualities = {
  low: { label: "Low", dpr: 0.85, particles: 6000, sculpture: 90, terrain: 85 },
  balanced: { label: "Balanced", dpr: 1.25, particles: 16000, sculpture: 150, terrain: 135 },
  high: { label: "High", dpr: 1.5, particles: 32000, sculpture: 220, terrain: 190 },
};
