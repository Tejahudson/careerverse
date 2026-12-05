import React from 'react';
import { MotionConfig } from 'framer-motion';
import { GameProvider, useGame } from '@/context/GameContext';
import { AmbientParticles } from '@/components/visuals/WorldIllustrations';
import { LandingPage } from '@/components/LandingPage';
import { OnboardingWizard } from '@/components/OnboardingWizard';
import { GameLayout } from '@/components/GameLayout';

const AppShell: React.FC = () => {
  const { state } = useGame();

  return (
    <div className="min-h-screen relative">
      <AmbientParticles />
      {state.hasOnboarded && state.profile ? <GameLayout /> : <LandingPage />}
      <OnboardingWizard />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <AppShell />
      </GameProvider>
    </MotionConfig>
  );
};

export default App;
