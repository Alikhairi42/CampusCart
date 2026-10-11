import Navbar from '../../components/shared/Navbar';
import HeroLeft from './HeroLeft';
import HeroRight from './HeroRight';
import StatsBar from './StatsBar';
import Features from './Features';
import EaseOfUse from './EaseOfUse';
import Security from './Security';
import Showcase from './Showcase';

export default function Home() {
  return (
    <div className="font-sans">
      <Navbar />
      {/* Main Content / Soft Premium Blue-Gray Background */}
      <div className="w-full bg-gradient-to-br from-slate-800 to-slate-900 flex flex-col relative overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/10 blur-[120px] pointer-events-none rounded-full"></div>
        <div className="min-h-fit xl:min-h-[890px] pt-32 xl:pt-52 px-6 sm:px-40 flex flex-col xl:flex-row justify-between items-start gap-10 pb-10 xl:pb-0">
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