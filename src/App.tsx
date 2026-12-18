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
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const openWaitlist = () => {
    setWaitlistOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-[#080a0f] text-[#f4f6fb]">
      <InteractiveBackdrop />
      <ScrollProgressHUD />
      <FloatingNav onJoinWaitlist={openWaitlist} />

      <main className="relative z-10">
        <HeroSection onJoinWaitlist={openWaitlist} />
        <AgentCanvasSection onJoinWaitlist={openWaitlist} />
        <CreamBentoStudios onJoinWaitlist={openWaitlist} />
        <SandboxRadarSection />
        <HitlConsoleSection onJoinWaitlist={openWaitlist} />
        <NumbersMicroVisuals />
      </main>

      <ParticleWordmarkFooter onJoinWaitlist={openWaitlist} />

      <SplitAuthModal open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
    </div>
  );
}
