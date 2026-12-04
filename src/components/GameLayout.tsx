import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Bot,
  Compass,
  Flame,
  GitBranch,
  Globe,
  Home,
  Menu,
  Play,
  Settings,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type { NavScreen } from '@shared/types';
import { getLevelProgress } from '@/engine/progression';
import { useGame } from '@/context/GameContext';
import { AvatarArt } from './visuals/AvatarArt';
import { AdventureHomeScreen } from './AdventureHomeScreen';
import { WorldMapScreen } from './WorldMapScreen';
import { MissionRunnerScreen } from './MissionRunnerScreen';
import { CharacterProfileScreen } from './CharacterProfileScreen';
import { SkillTreeScreen } from './SkillTreeScreen';
import { QuestsScreen } from './QuestsScreen';
import {
  AchievementsScreen,
  NovaCompanionScreen,
  SettingsScreen,
} from './SecondaryScreens';

const NAV_ITEMS: Array<{ id: NavScreen; label: string; icon: React.ElementType }> = [
  { id: 'adventure_home', label: 'Adventure Home', icon: Home },
  { id: 'world_map', label: 'World Map', icon: Globe },
  { id: 'active_missions', label: 'Active Missions', icon: Play },
  { id: 'character_profile', label: 'Character Profile', icon: User },
  { id: 'skill_tree', label: 'Career Skill Tree', icon: GitBranch },
  { id: 'daily_quests', label: 'Daily Quests', icon: Flame },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'nova_companion', label: 'NOVA Companion', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const GameLayout: React.FC = () => {
  const {
    state,
    navigate,
    toggleSound,
    toasts,
    dismissToast,
    novaError,
    clearNovaError,
  } = useGame();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!state.profile) return null;

  const { level, progressPercent } = getLevelProgress(state.xp);

  const handleNav = (id: NavScreen) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-starfield cyber-grid flex flex-col lg:flex-row relative">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#050816]/95 backdrop-blur-xl z-30">
        <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-white tracking-wider">
              CAREER<span className="text-cyan-400">VERSE</span>
            </div>
            <div className="text-[10px] text-slate-400">AI Career Exploration RPG</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-heading font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/15 border border-cyan-400/40 text-white shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-cyan-300' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Player Footer */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <AvatarArt avatarId={state.profile.avatarId} size={40} />
            <div className="min-w-0 flex-1">
              <div className="font-heading font-bold text-xs text-white truncate">
                {state.profile.name}
              </div>
              <div className="text-[10px] text-cyan-300">
                LVL {level} • {state.xp} XP
              </div>
              <div className="h-1 rounded-full bg-slate-800 mt-1 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen relative z-10">
        {/* Top HUD Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#050816]/85 backdrop-blur-xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl rpg-panel text-slate-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <span className="lg:hidden font-display font-bold text-sm text-white">
              CAREER<span className="text-cyan-400">VERSE</span>
            </span>

            {state.profile.isDemo && (
              <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/35 text-purple-200 text-[11px] font-semibold">
                Demo Mode: Alex
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-display font-bold text-white">LVL {level}</span>
              <span className="text-slate-400">({state.xp} XP)</span>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                state.aiStatus.geminiConfigured
                  ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                  : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
              }`}
            >
              {state.aiStatus.geminiConfigured ? 'Gemini Live' : 'Demo AI Simulation'}
            </span>

            <button
              onClick={toggleSound}
              className="p-2 rounded-xl rpg-panel text-slate-300 hover:text-cyan-300 cursor-pointer"
              title={state.soundEnabled ? 'Mute sound FX' : 'Enable sound FX'}
              aria-label="Toggle sound"
            >
              {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-b border-slate-800 bg-[#070b1d] px-4 py-3 space-y-1 z-20"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = state.activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-heading font-semibold cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 text-white border border-cyan-400/40'
                        : 'text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Banner */}
        {novaError && (
          <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between">
            <span>{novaError}</span>
            <button onClick={clearNovaError} className="underline ml-4 cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Active Screen Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.activeScreen}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {state.activeScreen === 'adventure_home' && <AdventureHomeScreen />}
              {state.activeScreen === 'world_map' && <WorldMapScreen />}
              {state.activeScreen === 'active_missions' && <MissionRunnerScreen />}
              {state.activeScreen === 'character_profile' && <CharacterProfileScreen />}
              {state.activeScreen === 'skill_tree' && <SkillTreeScreen />}
              {state.activeScreen === 'daily_quests' && <QuestsScreen />}
              {state.activeScreen === 'achievements' && <AchievementsScreen />}
              {state.activeScreen === 'nova_companion' && <NovaCompanionScreen />}
              {state.activeScreen === 'settings' && <SettingsScreen />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating RPG Toasts */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto rpg-panel rpg-panel-glow-cyan rounded-2xl p-3.5 shadow-2xl flex items-start justify-between gap-3"
            >
              <div>
                <div className="font-heading font-bold text-xs text-cyan-200">{t.title}</div>
                <div className="text-[11px] text-slate-300 mt-0.5">{t.subtitle}</div>
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
