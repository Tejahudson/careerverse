import React from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles, Compass, Volume2, VolumeX, Cpu, FlaskConical, Palette, Briefcase } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { NovaOrb } from './visuals/AvatarArt';

export const LandingPage: React.FC = () => {
  const { startOnboarding, startDemoAsAlex, state, toggleSound } = useGame();

  const worldNodes = [
    {
      label: 'Technology City',
      sub: 'AI • Software • Systems',
      icon: Cpu,
      color: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10',
      pos: 'top-[14%] left-[6%] md:left-[10%]',
    },
    {
      label: 'Medical Kingdom',
      sub: 'BioTech • Research • Lab',
      icon: FlaskConical,
      color: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10',
      pos: 'top-[14%] right-[6%] md:right-[10%]',
    },
    {
      label: 'Creative Realm',
      sub: 'Design • Film • Story',
      icon: Palette,
      color: 'text-purple-300 border-purple-400/40 bg-purple-500/10',
      pos: 'bottom-[12%] left-[6%] md:left-[12%]',
    },
    {
      label: 'Business Empire',
      sub: 'Startups • Strategy • Finance',
      icon: Briefcase,
      color: 'text-amber-300 border-amber-400/40 bg-amber-500/10',
      pos: 'bottom-[12%] right-[6%] md:right-[12%]',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-starfield cyber-grid flex flex-col">
      {/* Animated Interconnected Worlds SVG Constellation Background */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="link-cyan-purple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#a855f7" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <motion.path
          d="M 220 180 Q 600 80 980 180 T 950 620 Q 600 700 240 620 Z"
          fill="none"
          stroke="url(#link-cyan-purple)"
          strokeWidth="1.5"
          strokeDasharray="8 8"
          animate={{ strokeDashoffset: [0, -64] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        />
        <motion.line
          x1="220"
          y1="180"
          x2="950"
          y2="620"
          stroke="#22d3ee"
          strokeOpacity="0.2"
          strokeDasharray="4 6"
          animate={{ strokeDashoffset: [0, 40] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.line
          x1="980"
          y1="180"
          x2="240"
          y2="620"
          stroke="#a855f7"
          strokeOpacity="0.2"
          strokeDasharray="4 6"
          animate={{ strokeDashoffset: [0, -40] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <circle cx="600" cy="400" r="240" fill="none" stroke="#6366f1" strokeOpacity="0.14" />
        <circle cx="600" cy="400" r="340" fill="none" stroke="#22d3ee" strokeOpacity="0.08" strokeDasharray="10 10" />
      </svg>

      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600 p-[2px] shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-[#060919] rounded-[10px] flex items-center justify-center">
              <Compass className="w-5 h-5 text-cyan-300" />
            </div>
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-wider text-white">
              CAREER<span className="text-cyan-400">VERSE</span>
            </span>
            <p className="text-[11px] text-slate-400 tracking-wide">
              Play your future before choosing it.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border ${
              state.aiStatus.geminiConfigured
                ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            NOVA AI: {state.aiStatus.geminiConfigured ? 'Gemini Live' : 'Demo Simulation Ready'}
          </span>
          <button
            onClick={toggleSound}
            className="p-2.5 rounded-xl rpg-panel text-slate-300 hover:text-cyan-300 transition cursor-pointer"
            title={state.soundEnabled ? 'Mute sound FX' : 'Enable sound FX'}
            aria-label="Toggle sound effects"
          >
            {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Floating World Portals (Desktop Ambient Cards) */}
      <div className="pointer-events-none hidden lg:block">
        {worldNodes.map((w, idx) => {
          const Icon = w.icon;
          return (
            <motion.div
              key={w.label}
              className={`absolute ${w.pos} z-10 px-4 py-3 rounded-2xl border backdrop-blur-md ${w.color} animate-float-slow`}
              style={{ animationDelay: `${idx * 0.9}s` }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 0.92, scale: 1 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-5 h-5" />
                <div>
                  <div className="font-heading text-xs font-semibold tracking-wide text-white">
                    {w.label}
                  </div>
                  <div className="text-[11px] opacity-80">{w.sub}</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Hero Centerpiece */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full rpg-panel border-purple-400/30 mb-6">
            <NovaOrb size={24} />
            <span className="text-xs font-medium text-cyan-200 tracking-wide">
              AI-Powered Career Exploration RPG • Built for Students Exploring After Class 10
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12] mb-6">
            Your future isn&apos;t something you choose blindly.{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-purple-400 to-emerald-300 bg-clip-text text-transparent">
              It&apos;s something you explore.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10">
            Enter different career worlds, experience real challenges, discover your strengths and
            unlock your future.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={startOnboarding}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 text-white font-heading font-bold text-base tracking-wide shadow-xl shadow-cyan-500/25 hover:shadow-cyan-400/40 transition flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Compass className="w-5 h-5" />
              Start Your Adventure
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={startDemoAsAlex}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl rpg-panel border-cyan-400/40 text-cyan-200 hover:text-white hover:border-cyan-300 font-heading font-bold text-base tracking-wide transition flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Play Demo
            </motion.button>
          </div>

          {/* Mini Feature Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto text-left">
            {[
              { title: '4 Career Worlds', desc: 'Tech, Bio-Research, Creative, Business' },
              { title: 'Real Simulations', desc: 'Budgets, debugging, experiments, pitches' },
              { title: 'NOVA Game Master', desc: 'Evidence-driven AI mentorship' },
              { title: 'Dynamic Skill Trees', desc: 'Adapts to your time & feedback' },
            ].map((item) => (
              <div key={item.title} className="rpg-panel rounded-xl p-3">
                <div className="text-xs font-heading font-semibold text-cyan-300">
                  {item.title}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{item.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};
