import { useState } from 'react';
import { AgentCanvasSection } from './components/AgentCanvasSection';
import { CreamBentoStudios } from './components/CreamBentoStudios';
import { FloatingNav } from './components/FloatingNav';
import { HeroSection } from './components/HeroSection';
import { HitlConsoleSection } from './components/HitlConsoleSection';
import { InteractiveBackdrop } from './components/InteractiveBackdrop';
import { NumbersMicroVisuals } from './components/NumbersMicroVisuals';
import { ParticleWordmarkFooter } from './components/ParticleWordmarkFooter';
import { SandboxRadarSection } from './components/SandboxRadarSection';
import { ScrollProgressHUD } from './components/ScrollProgressHUD';
import { SplitAuthModal } from './components/SplitAuthModal';

export default function App() {
  const [authState, setAuthState] = useState<{
    open: boolean;
    mode: 'signin' | 'signup';
    intent: 'sample' | 'repo';
  }>({
    open: false,
    mode: 'signup',
    intent: 'sample',
  });

  const openAuth = (mode: 'signin' | 'signup', intent: 'sample' | 'repo' = 'sample') => {
    setAuthState({ open: true, mode, intent });
  };

  return (
    <div className="relative min-h-screen bg-[#06070a] text-[#f4f5f7]">
      <InteractiveBackdrop />
      <ScrollProgressHUD />
      <FloatingNav onOpenAuth={openAuth} />

      <main className="relative z-10">
        <HeroSection onOpenAuth={openAuth} />
        <AgentCanvasSection onOpenAuth={openAuth} />
        <CreamBentoStudios onOpenAuth={openAuth} />
        <SandboxRadarSection />
        <HitlConsoleSection onOpenAuth={openAuth} />
        <NumbersMicroVisuals />
      </main>

      <ParticleWordmarkFooter onOpenAuth={openAuth} />

      <SplitAuthModal
        open={authState.open}
        mode={authState.mode}
        intent={authState.intent}
        onClose={() => setAuthState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

