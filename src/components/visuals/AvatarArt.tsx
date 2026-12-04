import React from 'react';
import type { AvatarId } from '@shared/types';
import { AVATARS } from '@/engine/progression';

interface AvatarArtProps {
  avatarId: AvatarId;
  size?: number;
  className?: string;
}

export const AvatarArt: React.FC<AvatarArtProps> = ({
  avatarId,
  size = 64,
  className = '',
}) => {
  const cfg = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
  const p = cfg.primaryColor;
  const s = cfg.secondaryColor;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-label={`${cfg.name} avatar`}
    >
      <defs>
        <linearGradient id={`grad-${avatarId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p} stopOpacity="0.35" />
          <stop offset="100%" stopColor={s} stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={`glow-${avatarId}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={p} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#050714" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer RPG Hex / Ring Frame */}
      <circle cx="50" cy="50" r="46" fill="#090f24" stroke={p} strokeWidth="2.5" />
      <circle cx="50" cy="50" r="42" fill={`url(#grad-${avatarId})`} />
      <circle cx="50" cy="45" r="35" fill={`url(#glow-${avatarId})`} />

      {/* Shoulders / Suit */}
      <path
        d="M22 88 C24 67, 35 63, 50 63 C65 63, 76 67, 78 88 Z"
        fill="#131c3d"
        stroke={p}
        strokeWidth="1.8"
      />
      <path d="M40 64 L50 76 L60 64" fill="none" stroke={s} strokeWidth="2" />

      {/* Character Head & Distinct Silhouette */}
      <circle cx="50" cy="43" r="16" fill="#f1c7a6" />

      {avatarId === 'aria' && (
        <>
          {/* Sleek bob hair + star visor */}
          <path
            d="M32 42 C32 25, 68 25, 68 42 C68 33, 58 29, 50 29 C42 29, 32 33, 32 42 Z"
            fill="#1e1b4b"
          />
          <rect x="38" y="37" width="24" height="6" rx="3" fill={p} opacity="0.85" />
          <circle cx="50" cy="23" r="3" fill={p} />
        </>
      )}

      {avatarId === 'kael' && (
        <>
          {/* Spiky cyber hair + headset */}
          <path
            d="M33 38 L37 22 L46 29 L53 19 L60 28 L68 24 L67 40 C60 32, 40 32, 33 38 Z"
            fill="#0f172a"
          />
          <path d="M31 43 A19 19 0 0 1 69 43" fill="none" stroke={p} strokeWidth="2.5" />
          <circle cx="32" cy="44" r="4" fill={s} />
          <circle cx="68" cy="44" r="4" fill={s} />
        </>
      )}

      {avatarId === 'zara' && (
        <>
          {/* Flowing asymmetrical hair + prism earring */}
          <path
            d="M32 45 C31 24, 67 22, 69 46 C70 55, 65 60, 62 60 C64 47, 62 32, 50 31 C39 31, 35 42, 34 55 Z"
            fill="#3b0764"
          />
          <polygon points="33,52 36,57 33,62 30,57" fill={p} />
          <circle cx="44" cy="43" r="2" fill="#0f172a" />
          <circle cx="56" cy="43" r="2" fill="#0f172a" />
        </>
      )}

      {avatarId === 'rohan' && (
        <>
          {/* Sharp side-part + glowing collar badge */}
          <path
            d="M34 39 C34 25, 66 25, 66 39 C58 31, 43 32, 34 39 Z"
            fill="#1e293b"
          />
          <circle cx="44" cy="43" r="2" fill="#0f172a" />
          <circle cx="56" cy="43" r="2" fill="#0f172a" />
          <polygon points="50,79 54,84 50,89 46,84" fill={p} />
        </>
      )}

      {avatarId === 'mira' && (
        <>
          {/* Bun + bio-scanner monocle */}
          <circle cx="50" cy="24" r="7" fill="#064e3b" />
          <path
            d="M34 41 C34 26, 66 26, 66 41 C58 33, 42 33, 34 41 Z"
            fill="#064e3b"
          />
          <circle cx="56" cy="43" r="5" fill="none" stroke={p} strokeWidth="2" />
          <circle cx="44" cy="43" r="2" fill="#0f172a" />
        </>
      )}

      {avatarId === 'dev' && (
        <>
          {/* Hooded scholar + glowing runes */}
          <path
            d="M27 56 C27 25, 73 25, 73 56 C69 40, 62 29, 50 29 C38 29, 31 40, 27 56 Z"
            fill="#1e1b4b"
            stroke={s}
            strokeWidth="1.5"
          />
          <circle cx="44" cy="44" r="2" fill={p} />
          <circle cx="56" cy="44" r="2" fill={p} />
        </>
      )}

      {/* Subtle smile */}
      <path
        d="M45 51 Q50 55 55 51"
        fill="none"
        stroke="#7c4a32"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const NovaOrb: React.FC<{ size?: number; pulse?: boolean }> = ({
  size = 44,
  pulse = true,
}) => (
  <div
    className="relative inline-flex items-center justify-center shrink-0"
    style={{ width: size, height: size }}
  >
    {pulse && (
      <span className="absolute inset-0 rounded-full bg-cyan-400/25 animate-pulse-ring" />
    )}
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <radialGradient id="nova-core" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="45%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="none" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="5 4" />
      <circle cx="32" cy="32" r="20" fill="url(#nova-core)" />
      <path d="M22 32 Q32 22 42 32 Q32 42 22 32 Z" fill="#050714" opacity="0.35" />
      <circle cx="27" cy="29" r="2.2" fill="#ffffff" />
      <circle cx="37" cy="29" r="2.2" fill="#ffffff" />
    </svg>
  </div>
);
