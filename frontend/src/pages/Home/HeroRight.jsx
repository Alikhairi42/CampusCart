import { Package } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const S = 300; // box size in px
const H = S * 0.6; // box height

const faceStyle = {
  position: 'absolute',
  width: S,
  height: H,
  border: '1px solid rgba(255,255,255,0.18)',
  backdropFilter: 'blur(12px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const faces = [
  { bg: 'rgba(59,130,246,0.25)',  transform: `translateZ(${S / 2}px)`,                       icon: true  },
  { bg: 'rgba(59,130,246,0.15)',  transform: `rotateY(180deg) translateZ(${S / 2}px)`,        icon: false },
  { bg: 'rgba(37,99,235,0.18)',   transform: `rotateY(90deg) translateZ(${S / 2}px)`,         icon: false },
  { bg: 'rgba(37,99,235,0.18)',   transform: `rotateY(-90deg) translateZ(${S / 2}px)`,        icon: false },
  { bg: 'rgba(99,102,241,0.30)',  transform: `rotateX(90deg) translateZ(${H / 2}px)`,         icon: false, isTop: true },
  { bg: 'rgba(30,58,138,0.35)',   transform: `rotateX(-90deg) translateZ(${H / 2}px)`,        icon: false },
];

export default function HeroRight() {
  const { t } = useTranslation();
  return (
    <div className="hidden xl:flex w-full xl:w-1/2 flex-col items-center justify-center mt-12 xl:mt-0 gap-10">

      <style>{`
        @keyframes spin360 {
          from { transform: rotateX(-20deg) rotateY(0deg);   }
          to   { transform: rotateX(-20deg) rotateY(360deg); }
        }
        .box-spin { animation: spin360 6s linear infinite; transform-style: preserve-3d; }
      `}</style>

      {/* ── Ambient glow + centred perspective wrapper ── */}
      <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1600, paddingTop: H * 0.4, paddingBottom: H * 0.4 }}>
        <div
          className="absolute bg-blue-500/25 rounded-full blur-3xl pointer-events-none"
          style={{ width: S * 1.6, height: S * 1.6, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}
        />

        {/* ── 3D Box ── */}
        <div className="box-spin" style={{ width: S, height: H, position: 'relative' }}>
          {faces.map(({ bg, transform, icon, isTop }, i) => (
            <div
              key={i}
              style={{
                ...faceStyle,
                width:  isTop ? S : S,
                height: isTop ? S : H,
                background: bg,
                transform,
              }}
            >
              {icon && (
                <div className="flex flex-col items-center gap-2">
                  <Package size={32} className="text-white/80" />
                  <span className="text-white/60 text-[10px] font-bold tracking-widest uppercase">Compus Cart</span>
                </div>
              )}
              {/* Carton flap lines on top */}
              {isTop && (
                <>
                  <div style={{ position:'absolute', top:'50%', left:0, right:0, height:1, background:'rgba(255,255,255,0.15)' }} />
                  <div style={{ position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'rgba(255,255,255,0.15)' }} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Label under box ── */}
      <div className="flex items-center gap-2 text-blue-200/50 text-xs font-medium tracking-widest uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
        {t('home.productsShipped')}
      </div>
    </div>
  );
}
