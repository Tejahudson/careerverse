import type { WorldId } from '@shared/types';

export interface WorldConfig {
  id: WorldId;
  name: string;
  subtitle: string;
  tagline: string;
  accentColor: string;
  badgeClass: string;
  glowClass: string;
  gradientBg: string;
  careers: string[];
  explorationInsight: string;
  mapPosition: { x: number; y: number }; // percentage on world map
  coordinatesLabel: string;
}

export const WORLDS: Record<WorldId, WorldConfig> = {
  tech_city: {
    id: 'tech_city',
    name: 'Technology City',
    subtitle: 'Neon Circuits & Algorithmic Towers',
    tagline: 'Build intelligent systems, decode data anomalies, and engineer infrastructure.',
    accentColor: '#22d3ee',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    glowClass: 'rpg-panel-glow-cyan',
    gradientBg: 'from-cyan-500/20 via-blue-600/10 to-transparent',
    careers: [
      'Software Engineering',
      'Artificial Intelligence',
      'Data Science',
      'Systems Engineering',
    ],
    explorationInsight:
      'Great for curious builders who enjoy breaking complex problems into logical rules, debugging unexpected behavior, and designing scalable systems.',
    mapPosition: { x: 24, y: 28 },
    coordinatesLabel: 'SECTOR 01 // 28.4°N',
  },
  medical_kingdom: {
    id: 'medical_kingdom',
    name: 'Medical Kingdom',
    subtitle: 'Bio-Research Sanctuaries & Discovery Labs',
    tagline: 'Investigate living systems, design controlled experiments, and protect communities.',
    accentColor: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    glowClass: 'rpg-panel-glow-emerald',
    gradientBg: 'from-emerald-500/20 via-teal-600/10 to-transparent',
    careers: [
      'Biotechnology',
      'Scientific Research',
      'Public Health & Operations',
      'Medicine Foundations',
    ],
    explorationInsight:
      'Ideal for careful observers who love asking "why", testing hypotheses fairly, and translating evidence into safe, real-world breakthroughs. (All simulations are educational & non-clinical.)',
    mapPosition: { x: 75, y: 26 },
    coordinatesLabel: 'SECTOR 02 // 75.2°E',
  },
  creative_realm: {
    id: 'creative_realm',
    name: 'Creative Realm',
    subtitle: 'Floating Studios & Prism Citadels',
    tagline: 'Craft visual stories, shape memorable experiences, and turn ideas into culture.',
    accentColor: '#c084fc',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
    glowClass: 'rpg-panel-glow-purple',
    gradientBg: 'from-purple-500/20 via-fuchsia-600/10 to-transparent',
    careers: [
      'Graphic & Brand Design',
      'Animation & Motion',
      'Filmmaking & Storytelling',
      'Architecture & Experience Design',
    ],
    explorationInsight:
      'Suited for expressive thinkers who connect emotion with craft—balancing aesthetic vision, audience empathy, and practical constraints.',
    mapPosition: { x: 27, y: 73 },
    coordinatesLabel: 'SECTOR 03 // 41.9°S',
  },
  business_empire: {
    id: 'business_empire',
    name: 'Business Empire',
    subtitle: 'Orbital Exchanges & Venture Spires',
    tagline: 'Navigate high-stakes trade-offs, lead teams under pressure, and launch products.',
    accentColor: '#fbbf24',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    glowClass: 'rpg-panel-glow-purple',
    gradientBg: 'from-amber-500/20 via-orange-600/10 to-transparent',
    careers: [
      'Entrepreneurship',
      'Product Management',
      'Finance & Strategy',
      'Growth Marketing',
    ],
    explorationInsight:
      'Built for decisive strategists who enjoy juggling limited budgets, coordinating people, listening to customers, and turning uncertainty into action.',
    mapPosition: { x: 74, y: 74 },
    coordinatesLabel: 'SECTOR 04 // 88.6°W',
  },
};

export const WORLD_LIST = Object.values(WORLDS);
