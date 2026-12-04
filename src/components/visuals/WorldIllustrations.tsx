import React from 'react';
import type { WorldId } from '@shared/types';

export const WorldIllustration: React.FC<{ worldId: WorldId; className?: string }> = ({
  worldId,
  className = 'w-full h-36',
}) => {
  if (worldId === 'tech_city') {
    return (
      <svg viewBox="0 0 320 140" className={className} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="tc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#082f49" />
            <stop offset="100%" stopColor="#050714" />
          </linearGradient>
        </defs>
        <rect width="320" height="140" fill="url(#tc-sky)" />
        {/* Circuit grid */}
        <path d="M0 120 L320 120 M40 120 L60 95 L110 95" stroke="#22d3ee" strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
        {/* Towers */}
        <rect x="28" y="55" width="28" height="85" rx="3" fill="#0f172a" stroke="#22d3ee" strokeOpacity="0.5" />
        <rect x="68" y="30" width="38" height="110" rx="3" fill="#131f3e" stroke="#38bdf8" strokeOpacity="0.7" />
        <rect x="122" y="18" width="46" height="122" rx="4" fill="#0c1a36" stroke="#22d3ee" strokeWidth="1.5" />
        <rect x="182" y="45" width="36" height="95" rx="3" fill="#111d38" stroke="#6366f1" strokeOpacity="0.6" />
        <rect x="234" y="60" width="52" height="80" rx="3" fill="#0f172a" stroke="#22d3ee" strokeOpacity="0.45" />
        {/* Windows / Data nodes */}
        <line x1="132" y1="35" x2="158" y2="35" stroke="#22d3ee" strokeWidth="2" />
        <line x1="132" y1="48" x2="158" y2="48" stroke="#22d3ee" strokeWidth="2" opacity="0.6" />
        <line x1="132" y1="61" x2="150" y2="61" stroke="#34d399" strokeWidth="2" />
        <circle cx="145" cy="18" r="4" fill="#22d3ee" />
        <path d="M20 105 Q160 70 300 102" fill="none" stroke="#22d3ee" strokeDasharray="4 4" strokeOpacity="0.5" />
      </svg>
    );
  }

  if (worldId === 'medical_kingdom') {
    return (
      <svg viewBox="0 0 320 140" className={className} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="mk-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#064e3b" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#050714" />
          </linearGradient>
        </defs>
        <rect width="320" height="140" fill="url(#mk-sky)" />
        {/* Bio-Dome */}
        <path d="M85 130 A75 75 0 0 1 235 130 Z" fill="#0a2626" stroke="#10b981" strokeWidth="1.8" />
        <path d="M110 130 A50 50 0 0 1 210 130" fill="none" stroke="#34d399" strokeOpacity="0.4" />
        {/* Botanical / Helix */}
        <path d="M55 30 Q75 55 55 80 Q35 105 55 125" fill="none" stroke="#10b981" strokeWidth="2.2" />
        <path d="M75 30 Q55 55 75 80 Q95 105 75 125" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
        <line x1="57" y1="45" x2="73" y2="45" stroke="#6ee7b7" strokeWidth="1.5" />
        <line x1="57" y1="95" x2="73" y2="95" stroke="#6ee7b7" strokeWidth="1.5" />
        {/* Pulse Wave */}
        <path d="M180 75 L220 75 L232 52 L245 96 L258 68 L270 75 L310 75" fill="none" stroke="#34d399" strokeWidth="2.2" />
        <circle cx="160" cy="70" r="10" fill="#10b981" fillOpacity="0.25" stroke="#34d399" />
      </svg>
    );
  }

  if (worldId === 'creative_realm') {
    return (
      <svg viewBox="0 0 320 140" className={className} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="cr-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b0764" />
            <stop offset="100%" stopColor="#050714" />
          </linearGradient>
        </defs>
        <rect width="320" height="140" fill="url(#cr-sky)" />
        {/* Floating Prisms & Orbital Arcs */}
        <ellipse cx="160" cy="82" rx="115" ry="26" fill="none" stroke="#c084fc" strokeOpacity="0.35" strokeDasharray="5 5" />
        <polygon points="160,18 202,75 160,115 118,75" fill="#581c87" fillOpacity="0.55" stroke="#e879f9" strokeWidth="1.8" />
        <polygon points="160,18 202,75 160,75" fill="#c084fc" fillOpacity="0.25" />
        <circle cx="72" cy="48" r="16" fill="#ec4899" fillOpacity="0.25" stroke="#f472b6" />
        <polygon points="248,42 276,84 226,84" fill="#6366f1" fillOpacity="0.3" stroke="#a855f7" />
        <circle cx="235" cy="108" r="4" fill="#f472b6" />
        <circle cx="92" cy="102" r="3" fill="#22d3ee" />
      </svg>
    );
  }

  // business_empire
  return (
    <svg viewBox="0 0 320 140" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="be-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#451a03" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#050714" />
        </linearGradient>
      </defs>
      <rect width="320" height="140" fill="url(#be-sky)" />
      {/* Rising Strategy Spires & Trajectory Curve */}
      <rect x="45" y="88" width="32" height="52" fill="#1e1b2e" stroke="#f59e0b" strokeOpacity="0.5" />
      <rect x="92" y="66" width="36" height="74" fill="#1e1b2e" stroke="#fbbf24" strokeOpacity="0.6" />
      <rect x="142" y="42" width="40" height="98" fill="#241b35" stroke="#fbbf24" strokeWidth="1.6" />
      <rect x="198" y="58" width="34" height="82" fill="#1e1b2e" stroke="#f97316" strokeOpacity="0.6" />
      <path d="M25 110 C90 95, 130 65, 290 28" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
      <polygon points="290,28 278,27 284,38" fill="#fbbf24" />
      <circle cx="162" cy="42" r="5" fill="#fbbf24" />
    </svg>
  );
};

export const AmbientParticles: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
    <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-purple-600/10 blur-3xl" />
    <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
    <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
  </div>
);
