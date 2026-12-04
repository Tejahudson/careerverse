import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import type { AvatarId, PlayerProfile } from '@shared/types';
import { AVATARS } from '@/engine/progression';
import { useGame } from '@/context/GameContext';
import { AvatarArt, NovaOrb } from './visuals/AvatarArt';

const EDUCATION_LEVELS = [
  'Class 10 Completed (Choosing Stream)',
  'Class 11–12 (Science)',
  'Class 11–12 (Commerce)',
  'Class 11–12 (Arts / Humanities)',
  'Undergraduate Year 1–2',
  'Exploring Independently',
];

const SUBJECT_CHIPS = [
  'Mathematics',
  'Physics',
  'Biology',
  'Computer Science',
  'Economics',
  'Visual Arts',
  'Literature & Writing',
  'History & Social Studies',
];

const INTEREST_CHIPS = [
  'Logic Puzzles',
  'Building Apps / Gadgets',
  'Design & Illustration',
  'Filmmaking & Storytelling',
  'Experiments & Nature',
  'Leading Teams & Events',
  'Finance & Startups',
  'Helping Communities',
];

export const OnboardingWizard: React.FC = () => {
  const { showOnboardingModal, setShowOnboardingModal, completeOnboarding, startDemoAsAlex } =
    useGame();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [educationLevel, setEducationLevel] = useState(EDUCATION_LEVELS[0]);
  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>(['Mathematics']);
  const [interests, setInterests] = useState<string[]>(['Logic Puzzles']);
  const [availableHoursPerWeek, setAvailableHoursPerWeek] = useState(6);
  const [careerAspirations, setCareerAspirations] = useState('');
  const [avatarId, setAvatarId] = useState<AvatarId>('aria');

  if (!showOnboardingModal) return null;

  const toggleChip = (list: string[], setList: (v: string[]) => void, item: string) => {
    if (list.includes(item)) {
      if (list.length > 1) setList(list.filter((x) => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleFinish = () => {
    const profile: PlayerProfile = {
      name: name.trim() || 'Explorer',
      educationLevel,
      favoriteSubjects,
      interests,
      availableHoursPerWeek,
      careerAspirations: careerAspirations.trim() || 'Undecided — Open to Exploring',
      avatarId,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    completeOnboarding(profile);
  };

  const canProceed = step === 0 ? name.trim().length >= 1 : true;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03050f]/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-2xl rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
      >
        <button
          onClick={() => setShowOnboardingModal(false)}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          aria-label="Close character creation"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <NovaOrb size={40} />
          <div>
            <div className="text-[11px] uppercase tracking-widest text-cyan-400 font-semibold">
              Character Creation • Level 1 Explorer
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Initialize Your CareerVerse Identity
            </h2>
          </div>
        </div>

        {/* Step Bar */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {['Identity', 'Subjects & Sparks', 'Time & Goals', 'Choose Avatar'].map((label, i) => (
            <div key={label} className="space-y-1">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  i <= step
                    ? 'bg-gradient-to-r from-cyan-400 to-purple-500'
                    : 'bg-slate-800'
                }`}
              />
              <span
                className={`block text-[10px] font-medium ${
                  i === step ? 'text-cyan-300' : 'text-slate-500'
                }`}
              >
                {label}
              </span>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-sm font-heading font-semibold text-slate-200 mb-2">
                  Explorer Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name (e.g., Priya, Arjun, Alex)"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 focus:border-cyan-400 outline-none text-white"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-heading font-semibold text-slate-200 mb-2">
                  Current Educational Stage
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EDUCATION_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEducationLevel(lvl)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition cursor-pointer ${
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
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-sm font-heading font-semibold text-slate-200 mb-2">
                  Favourite Subjects (Select 1 or more)
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_CHIPS.map((sub) => {
                    const active = favoriteSubjects.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleChip(favoriteSubjects, setFavoriteSubjects, sub)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                            : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-heading font-semibold text-slate-200 mb-2">
                  What sparks your curiosity?
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_CHIPS.map((intr) => {
                    const active = interests.includes(intr);
                    return (
                      <button
                        key={intr}
                        type="button"
                        onClick={() => toggleChip(interests, setInterests, intr)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          active
                            ? 'border-purple-400 bg-purple-500/20 text-purple-200'
                            : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white'
                        }`}
                      >
                        {intr}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-5"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-heading font-semibold text-slate-200">
                    Available Exploration Time Per Week
                  </label>
                  <span className="text-sm font-display font-bold text-cyan-300">
                    {availableHoursPerWeek} hrs / week
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={availableHoursPerWeek}
                  onChange={(e) => setAvailableHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>2 hrs (Light / Busy Exams)</span>
                  <span>10 hrs (Balanced)</span>
                  <span>20 hrs (Deep Sprint)</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-heading font-semibold text-slate-200 mb-1">
                  Career Aspirations, If Any{' '}
                  <span className="text-xs font-normal text-emerald-400">(Optional!)</span>
                </label>
                <p className="text-xs text-slate-400 mb-2">
                  No pressure to pick a career right now—you start with an unknown career profile and
                  discover through gameplay.
                </p>
                <input
                  type="text"
                  value={careerAspirations}
                  onChange={(e) => setCareerAspirations(e.target.value)}
                  placeholder="Leave blank if undecided, or mention ideas like AI, Design, Medicine..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 focus:border-cyan-400 outline-none text-white text-sm"
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-4"
            >
              <label className="block text-sm font-heading font-semibold text-slate-200">
                Choose Your Explorer Avatar
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {AVATARS.map((av) => {
                  const selected = avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarId(av.id)}
                      className={`p-3 rounded-2xl border text-left transition flex flex-col items-center cursor-pointer ${
                        selected
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/15'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <AvatarArt avatarId={av.id} size={64} />
                      <div className="mt-2 font-heading font-bold text-sm text-white">
                        {av.name}
                      </div>
                      <div className="text-[11px] text-cyan-300">{av.archetype}</div>
                      <div className="text-[10px] text-slate-400 text-center mt-1 leading-tight">
                        {av.vibe}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Controls */}
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <button
                type="button"
                onClick={startDemoAsAlex}
                className="px-3.5 py-2 rounded-xl text-xs text-cyan-300 hover:bg-cyan-500/10 border border-cyan-500/30 cursor-pointer"
              >
                Quick-Load Demo (Alex)
              </button>
            )}
          </div>

          {step < 3 ? (
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => setStep((s) => s + 1)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-heading font-semibold text-sm flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-heading font-bold text-sm flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Enter CareerVerse
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
