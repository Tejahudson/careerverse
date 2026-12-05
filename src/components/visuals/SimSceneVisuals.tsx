import React from 'react';
import { AlertTriangle, CheckCircle2, Cpu, Radio, Sparkles, Users } from 'lucide-react';
import type { SimNpc, SimSceneType, SimState } from '@shared/types';

interface SceneProps {
  sceneType: SimSceneType;
  simState: SimState;
  npcs: SimNpc[];
  activeNpcReaction?: { npcName: string; role: string; text: string } | null;
}

export const SimSceneVisuals: React.FC<SceneProps> = ({
  sceneType,
  simState,
  npcs,
  activeNpcReaction,
}) => {
  const { vars, flags, discoveredClues } = simState;

  return (
    <div className="space-y-3">
      {/* Live Visual Environment Panel */}
      {sceneType === 'startup_warroom' && (
        <div className="rounded-2xl bg-[#050918] border border-amber-500/25 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              StudyPulse War Room • Day {Math.max(1, 8 - (vars.daysLeft ?? 7))}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                (vars.trust ?? 45) >= 65
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                  : (vars.trust ?? 45) < 40
                  ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
              }`}
            >
              {(vars.trust ?? 45) >= 65
                ? 'Beta Users Happy'
                : (vars.trust ?? 45) < 40
                ? 'Churn Alert Rising'
                : 'Onboarding Friction Active'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {npcs.map((npc) => (
              <div
                key={npc.id}
                className="p-2.5 rounded-xl bg-slate-900/85 border border-slate-800 flex items-start gap-2.5"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-xs text-slate-950 shrink-0"
                  style={{ backgroundColor: npc.accentColor }}
                >
                  {npc.name[0]}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-heading font-bold text-white">{npc.name}</div>
                  <div className="text-[10px] text-cyan-300">{npc.role}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{npc.specialty}</div>
                </div>
              </div>
            ))}
          </div>

          {flags.hype_backfire && (
            <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
              <span>
                Live Surge: 180 new students hit the broken onboarding—65 new support tickets!
              </span>
            </div>
          )}

          {discoveredClues.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {discoveredClues.map((clue) => (
                <span
                  key={clue}
                  className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[11px] inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {clue}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {sceneType === 'traffic_grid' && (
        <div className="rounded-2xl bg-[#050918] border border-cyan-500/25 p-4 flex flex-col sm:flex-row items-center gap-4">
          <svg viewBox="0 0 220 130" className="w-48 h-28 shrink-0">
            <rect width="220" height="130" rx="10" fill="#070d20" />
            {/* Roads */}
            <rect x="90" y="0" width="40" height="130" fill="#1e293b" />
            <rect x="0" y="45" width="220" height="40" fill="#1e293b" />
            {/* Signal Lights */}
            <circle
              cx="84"
              cy="40"
              r="6"
              fill={(vars.gridFlow ?? 25) >= 60 ? '#10b981' : '#ef4444'}
            />
            <circle
              cx="136"
              cy="90"
              r="6"
              fill={flags.sensor_isolated ? '#10b981' : '#f59e0b'}
            />
            {/* Stuck East-West Queue Bars */}
            <rect
              x="12"
              y="56"
              width={Math.max(14, 70 - Math.round((vars.gridFlow ?? 25) * 0.6))}
              height="8"
              rx="3"
              fill={(vars.gridFlow ?? 25) >= 60 ? '#22d3ee' : '#f97316'}
            />
            <rect
              x="12"
              y="68"
              width={Math.max(10, 62 - Math.round((vars.gridFlow ?? 25) * 0.5))}
              height="8"
              rx="3"
              fill="#38bdf8"
            />
            <text x="10" y="18" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              FLOW: {vars.gridFlow ?? 25}%
            </text>
            <text x="138" y="18" fill={flags.sensor_isolated ? '#34d399' : '#f87171'} fontSize="9" fontFamily="monospace">
              BTN: {flags.sensor_isolated ? 'GUARDED' : 'STUCK TRUE'}
            </text>
          </svg>
          <div className="space-y-1.5 text-xs flex-1">
            <div className="font-heading font-bold text-cyan-300 flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              Junction 04 Live Telemetry
            </div>
            <p className="text-slate-300 leading-relaxed">
              {(vars.gridFlow ?? 25) >= 70
                ? 'East-West buses are clearing smoothly with max-wait guardrails active.'
                : 'East-West vehicles remain backed up while North-South green keeps extending.'}
            </p>
            {discoveredClues.length > 0 && (
              <div className="text-[11px] text-emerald-300">
                Discovered: {discoveredClues.join(' • ')}
              </div>
            )}
          </div>
        </div>
      )}

      {sceneType === 'flood_telemetry' && (
        <div className="rounded-2xl bg-[#050918] border border-cyan-500/25 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-heading font-bold text-cyan-300 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              Coastal River Gauge vs. Tide Model
            </span>
            <span className="font-mono text-[11px] text-slate-300">
              River: 1.8m (Safe &lt; 3.2m) • Accuracy: {vars.alertAccuracy ?? 42}%
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-slate-400">River Level</div>
              <div className="font-bold text-emerald-300">1.8m (Normal)</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-slate-400">Tide Level</div>
              <div className="font-bold text-amber-300">High (Midnight)</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-slate-400">Model Weighting</div>
              <div className="font-bold text-cyan-300">
                {flags.spurious_found ? 'Fixed Gate' : 'Tide-Biased'}
              </div>
            </div>
          </div>
        </div>
      )}

      {sceneType === 'botanical_lab' && (
        <div className="rounded-2xl bg-[#050918] border border-emerald-500/25 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-heading font-bold text-emerald-300">
              Greenhouse Controlled Tray Monitor
            </span>
            <span className="text-[11px] text-slate-400">
              Control Rigor: {vars.controlValidity ?? 35}%
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-semibold text-white">Tray A (Baseline)</div>
              <div className="text-slate-400">Clay • 4h light • Plain</div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-emerald-400 w-[55%]" />
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-semibold text-white">Tray B (Mixed)</div>
              <div className="text-slate-400">Loam • 8h light • Nut-X</div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-amber-400 w-[85%]" />
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/30">
              <div className="font-semibold text-emerald-200">Clean Trial</div>
              <div className="text-slate-400">
                {flags.vars_isolated ? '1 Variable Isolated' : 'Pending Control'}
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-cyan-400 transition-all"
                  style={{ width: `${vars.controlValidity ?? 35}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {sceneType === 'cold_chain' && (
        <div className="rounded-2xl bg-[#050918] border border-emerald-500/25 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-heading font-bold text-emerald-300">
              Bio-Courier Thermal Telemetry (Safe: 2°C – 8°C)
            </span>
            <span className="font-mono text-cyan-300">
              Current Temp: {((vars.vialTempTenths ?? 58) / 10).toFixed(1)}°C
            </span>
          </div>
          <div className="h-3 rounded-full bg-gradient-to-r from-sky-500/40 via-emerald-500/50 to-rose-500/50 relative border border-slate-700">
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-cyan-400 shadow transition-all"
              style={{
                left: `${Math.min(95, Math.max(5, ((vars.vialTempTenths ?? 58) / 100) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {(sceneType === 'fashion_studio' ||
        sceneType === 'museum_floor' ||
        sceneType === 'fintech_ledger') && (
        <div className="rounded-2xl bg-[#050918] border border-purple-500/25 p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-purple-200 font-heading font-semibold">
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>
              {sceneType === 'fashion_studio'
                ? 'EcoThread Creative Warboard'
                : sceneType === 'museum_floor'
                ? 'Space Exhibit Hall Blueprint (12m × 8m)'
                : 'Campus FinTech Unit Economics Board'}
            </span>
          </div>
          {discoveredClues.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {discoveredClues.map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] text-cyan-200"
                >
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Live NPC Reaction Bubble */}
      {activeNpcReaction && (
        <div className="rounded-2xl bg-indigo-950/50 border border-cyan-400/35 p-3.5 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center font-display font-bold text-xs text-cyan-200 shrink-0">
            {activeNpcReaction.npcName[0]}
          </div>
          <div>
            <div className="text-[11px] font-heading font-bold text-cyan-300">
              {activeNpcReaction.npcName} • {activeNpcReaction.role}
            </div>
            <p className="text-xs text-slate-100 mt-0.5 leading-relaxed">
              &ldquo;{activeNpcReaction.text}&rdquo;
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
