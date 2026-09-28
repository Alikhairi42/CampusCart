import Navbar from '../components/Navbar';
import HeroLeft from '../components/HeroLeft';
import HeroRight from '../components/HeroRight';
import StatsBar from '../components/StatsBar';
import Features from '../components/Features';
import EaseOfUse from '../components/EaseOfUse';
import Security from '../components/Security';
import Showcase from '../components/Showcase';

export default function Home() {
  return (
    <div className="font-sans">
      <Navbar />
      {/* Main Content / Soft Premium Blue-Gray Background */}
      <div className="w-full bg-gradient-to-br from-slate-800 to-slate-900 flex flex-col relative overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/10 blur-[120px] pointer-events-none rounded-full"></div>
        <div className="h-[890px] pt-52 px-6 sm:px-40 flex flex-col xl:flex-row justify-between items-start gap-10">
          <HeroLeft />
          <HeroRight />
        </div>
        <StatsBar />
      </div>

      {/* New Sections */}
      <Showcase />
      <Features />
      <EaseOfUse />
      <Security />
    </div>
  );
}