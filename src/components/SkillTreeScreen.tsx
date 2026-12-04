import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  GitBranch,
  Lock,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { SkillNode } from '@shared/types';
import { useGame } from '@/context/GameContext';

export const SkillTreeScreen: React.FC = () => {
  const {
    state,
    updateSkillNodeState,
    requestCareerRecommendations,
    updatePathwayStatus,
    navigate,
    isNovaBusy,
  } = useGame();

  const tree = state.skillTree;
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (tree && (!selectedNodeId || !tree.nodes.some((n) => n.id === selectedNodeId))) {
      const firstActive =
        tree.nodes.find((n) => n.state === 'available' || n.state === 'in_progress') ||
        tree.nodes[0];
      if (firstActive) setSelectedNodeId(firstActive.id);
    }
  }, [tree, selectedNodeId]);

  if (!tree) {
    return (
      <div className="rpg-panel rounded-3xl p-8 text-center max-w-2xl mx-auto space-y-4">
        <GitBranch className="w-12 h-12 text-cyan-400 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-white">
          Unlock Your Personalized Career Skill Tree
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Instead of a static roadmap, NOVA generates a branching RPG skill tree adapted to your
          education stage and weekly hours once you select an exploratory career pathway.
        </p>

        {state.careerPathways.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-2">
            {state.careerPathways.map((p) => (
              <button
                key={p.id}
                disabled={isNovaBusy}
                onClick={() => updatePathwayStatus(p.id, 'selected')}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400 transition cursor-pointer"
              >
                <div className="font-heading font-bold text-sm text-white">{p.title}</div>
                <div className="text-[11px] text-cyan-300 mt-1">Click to unlock tree →</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {state.completedMissions.length > 0 ? (
              <button
                disabled={isNovaBusy}
                onClick={requestCareerRecommendations}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-sm font-heading font-bold flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {isNovaBusy ? 'Generating Pathways...' : 'Generate 3 Career Pathways'}
              </button>
            ) : (
              <button
                onClick={() => navigate('world_map')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-heading font-bold cursor-pointer"
              >
                Complete a Mission First
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  const maxTier = Math.max(...tree.nodes.map((n) => n.tier), 4);
  const svgWidth = Math.max(780, (maxTier + 1) * 195);
  const svgHeight = 400;

  const getCoords = (node: SkillNode) => {
    const x = 105 + node.tier * 185;
    const laneY = [85, 200, 315];
    const y = laneY[node.lane] ?? 200;
    return { x, y };
  };

  const selectedNode = tree.nodes.find((n) => n.id === selectedNodeId) || tree.nodes[0];
  const completedCount = tree.nodes.filter((n) => n.state === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
              Interactive Skill Tree
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
              {tree.mode === 'live' ? 'LIVE GEMINI AI' : 'DEMO AI SIMULATION'}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            {tree.pathwayTitle}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Adapted for: {tree.adaptedFor} • {completedCount}/{tree.nodes.length} Nodes Mastered
          </p>
        </div>

        <button
          onClick={() => navigate('character_profile')}
          className="px-4 py-2 rounded-xl rpg-panel text-xs text-cyan-300 hover:text-white font-heading font-semibold self-start cursor-pointer"
        >
          Switch Career Pathway
        </button>
      </div>

      {/* Visual Branching Skill Graph + Node Detail Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* SVG Skill Graph Canvas */}
        <div className="xl:col-span-8 rpg-panel rounded-3xl p-4 sm:p-5 overflow-x-auto">
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 mb-3 px-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> In Progress
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" /> Locked
            </span>
          </div>

          <div
            className="relative rounded-2xl bg-[#050816] border border-slate-800/90 cyber-grid"
            style={{ width: svgWidth, height: svgHeight }}
          >
            {/* Glowing Bezier Edges */}
            <svg width={svgWidth} height={svgHeight} className="absolute inset-0 pointer-events-none">
              <defs>
                <filter id="glow-line">
                  <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {tree.nodes.map((node) =>
                node.prerequisites.map((preId) => {
                  const parent = tree.nodes.find((p) => p.id === preId);
                  if (!parent) return null;
                  const p1 = getCoords(parent);
                  const p2 = getCoords(node);
                  const midX = (p1.x + p2.x) / 2;
                  const isUnlockedPath =
                    parent.state === 'completed' || node.state !== 'locked';
                  const strokeColor =
                    node.state === 'completed'
                      ? '#10b981'
                      : isUnlockedPath
                      ? '#22d3ee'
                      : '#334155';

                  return (
                    <path
                      key={`${preId}->${node.id}`}
                      d={`M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isUnlockedPath ? 2.5 : 1.5}
                      strokeDasharray={isUnlockedPath ? undefined : '5 5'}
                      filter={isUnlockedPath ? 'url(#glow-line)' : undefined}
                      opacity={isUnlockedPath ? 0.9 : 0.45}
                    />
                  );
                })
              )}
            </svg>

            {/* Skill Nodes */}
            {tree.nodes.map((node) => {
              const { x, y } = getCoords(node);
              const isSelected = selectedNode?.id === node.id;

              const styleByState = {
                completed: 'border-emerald-400 bg-emerald-950/80 text-emerald-100',
                in_progress: 'border-purple-400 bg-purple-950/80 text-purple-100',
                available: 'border-cyan-400 bg-slate-900/95 text-white shadow-lg shadow-cyan-500/20',
                locked: 'border-slate-700 bg-slate-950/85 text-slate-500',
              }[node.state];

              return (
                <motion.button
                  key={node.id}
                  whileHover={{ scale: 1.04 }}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ left: x, top: y }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-[152px] p-2.5 rounded-2xl border text-left transition cursor-pointer ${styleByState} ${
                    isSelected ? 'ring-2 ring-white/70' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[9px] uppercase tracking-wider opacity-75 truncate">
                      {node.branch}
                    </span>
                    {node.state === 'completed' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                    {node.state === 'locked' && (
                      <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <div className="font-heading font-bold text-xs leading-snug">
                    {node.title}
                  </div>
                  <div className="text-[10px] opacity-75 mt-1">{node.estimatedEffort}</div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Details & Unlock Controls */}
        {selectedNode && (
          <div className="xl:col-span-4 rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-[11px]">
                  {selectedNode.branch}
                </span>
                <span className="text-xs uppercase font-bold tracking-wider text-cyan-300">
                  {selectedNode.state.replace('_', ' ')}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {selectedNode.title}
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                  <Clock className="w-3.5 h-3.5" />
                  Estimated Effort: {selectedNode.estimatedEffort}
                </div>
              </div>

              {selectedNode.prerequisites.length > 0 && (
                <div className="text-xs text-slate-300">
                  <span className="text-slate-400">Prerequisites: </span>
                  {selectedNode.prerequisites
                    .map((id) => tree.nodes.find((n) => n.id === id)?.title || id)
                    .join(', ')}
                </div>
              )}

              <div>
                <div className="text-xs font-semibold text-cyan-300 mb-1.5">
                  Learning Objectives
                </div>
                <ul className="space-y-1 text-xs text-slate-200">
                  {selectedNode.objectives.map((obj, i) => (
                    <li key={i}>• {obj}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-semibold text-purple-300 mb-1.5">
                  Recommended Resources
                </div>
                <div className="space-y-1.5">
                  {selectedNode.resources.map((res, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-slate-200">
                        <BookOpen className="w-3.5 h-3.5 text-purple-300" />
                        {res.title}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {res.type} • {res.duration}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                <div className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold mb-1">
                  Practical Challenge
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {selectedNode.practicalChallenge}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              {selectedNode.state === 'locked' && (
                <div className="text-xs text-slate-400 text-center py-2">
                  Complete prerequisite node(s) to unlock this skill.
                </div>
              )}

              {selectedNode.state === 'available' && (
                <button
                  onClick={() => updateSkillNodeState(selectedNode.id, 'in_progress')}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-heading font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Learning This Node
                </button>
              )}

              {(selectedNode.state === 'available' || selectedNode.state === 'in_progress') && (
                <button
                  onClick={() => updateSkillNodeState(selectedNode.id, 'completed')}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-heading font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  Complete Challenge & Unlock Next (+65 XP)
                </button>
              )}

              {selectedNode.state === 'completed' && (
                <div className="py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-semibold text-center">
                  ✓ Skill Node Mastered & Added to Inventory
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
