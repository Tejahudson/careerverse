import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles, X } from 'lucide-react';
import type { AvatarId, PlayerProfile } from '@shared/types';
import { AVATARS } from '@/engine/progression';
import { useGame } from '@/context/GameContext';
import { AvatarArt, NovaOrb } from './visuals/AvatarArt';

const EDUCATION_LEVELS = [
  'Class 10 Completed',
  'Class 11–12 (Science)',
  'Class 11–12 (Commerce)',
  'Class 11–12 (Arts / Humanities)',
  'Undergraduate Year 1–2',
  'Exploring Independently',
];

export const OnboardingWizard: React.FC = () => {
  const { showOnboardingModal, setShowOnboardingModal, completeOnboarding, startDemoAsAlex } =
    useGame();

  const [name, setName] = useState('');
  const [educationLevel, setEducationLevel] = useState(EDUCATION_LEVELS[0]);
  const [avatarId, setAvatarId] = useState<AvatarId>('aria');

  if (!showOnboardingModal) return null;

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    const profile: PlayerProfile = {
      name: name.trim() || 'Explorer',
      educationLevel,
      favoriteSubjects: ['Exploring'],
      interests: ['Hands-On Discovery'],
      availableHoursPerWeek: 6,
      careerAspirations: 'Undecided — Open to Exploring',
      avatarId,
      isDemo: false,
      createdAt: new Date().toISOString(),
      profileCompletedDetails: false,
    };
    completeOnboarding(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03050f]/85 backdrop-blur-md">
      <motion.form
        onSubmit={handleFinish}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-xl rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto space-y-5"
      >
        <button
          type="button"
          onClick={() => setShowOnboardingModal(false)}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          aria-label="Close character creation"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <NovaOrb size={40} />
          <div>
            <div className="text-[11px] uppercase tracking-widest text-cyan-400 font-semibold">
              Quick Launch • Under 30 Seconds
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Create Your Explorer
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              No career quiz upfront—jump into your first live scenario right away.
            </p>
          </div>
        </div>

        {/* Name */}
        <div>
          <label
            htmlFor="explorer-name"
            className="block text-xs font-heading font-semibold text-slate-200 mb-1.5"
          >
            Your First Name
          </label>
          <input
            id="explorer-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Priya, Arjun, Alex"
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 focus:border-cyan-400 outline-none text-white text-sm"
            autoFocus
          />
        </div>

        {/* Education Stage */}
        <div>
          <span className="block text-xs font-heading font-semibold text-slate-200 mb-1.5">
            Current Stage
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EDUCATION_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setEducationLevel(lvl)}
                className={`text-left px-3 py-2 rounded-xl border text-[11px] font-medium transition cursor-pointer ${
                  educationLevel === lvl
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Avatar Picker */}
        <div>
          <span className="block text-xs font-heading font-semibold text-slate-200 mb-2">
            Pick Your Avatar
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {AVATARS.map((av) => {
              const selected = avatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarId(av.id)}
                  className={`p-2 rounded-2xl border flex flex-col items-center transition cursor-pointer ${
                    selected
                      ? 'border-cyan-400 bg-cyan-500/15 shadow-md shadow-cyan-500/15'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <AvatarArt avatarId={av.id} size={46} />
                  <span className="mt-1 font-heading font-bold text-[11px] text-white">
                    {av.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={startDemoAsAlex}
            className="px-3.5 py-2 rounded-xl text-xs text-cyan-300 hover:bg-cyan-500/10 border border-cyan-500/30 flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Load Demo (Alex)
          </button>

          <button
            type="submit"
            disabled={name.trim().length === 0}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-heading font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Enter CareerVerse
          </button>
        </div>
      </motion.form>
    </div>
  );
};
