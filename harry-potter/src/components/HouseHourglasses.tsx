import React, { useEffect, useRef } from 'react';
import { HOUSE_META, PlayableHouse, useWizard } from '../context/WizardContext';

const BASE = import.meta.env.BASE_URL;

const GEM_COLORS: Record<PlayableHouse, { fill: string; highlight: string; glow: string; gemName: string }> = {
  gryffindor: { fill: '#d62f45', highlight: '#ff8da0', glow: '#ff4860', gemName: 'Rubies' },
  slytherin: { fill: '#28c47e', highlight: '#9df5cc', glow: '#3fe096', gemName: 'Emeralds' },
  ravenclaw: { fill: '#4b9cff', highlight: '#b5d8ff', glow: '#6bb0ff', gemName: 'Sapphires' },
  hufflepuff: { fill: '#f2c138', highlight: '#fff0a6', glow: '#ffd55c', gemName: 'Diamonds' },
};

interface VesselProps {
  houseId: PlayableHouse;
  score: number;
  maxScore: number;
  active: boolean;
  onSelect: () => void;
}

const HourglassVessel: React.FC<VesselProps> = ({ houseId, score, maxScore, active, onSelect }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevScoreRef = useRef(score);
  const fallingRef = useRef<Array<{ x: number; y: number; vy: number; sz: number }>>([]);
  const gem = GEM_COLORS[houseId];
  const meta = HOUSE_META[houseId];
  const ratio = Math.max(0.18, Math.min(0.92, score / Math.max(1, maxScore)));

  useEffect(() => {
    if (score > prevScoreRef.current) {
      const burst = Math.min(18, Math.max(5, Math.round((score - prevScoreRef.current) / 3)));
      for (let i = 0; i < burst; i++) {
        fallingRef.current.push({
          x: 68 + (Math.random() - 0.5) * 26,
          y: 26 + Math.random() * 44,
          vy: 1.5 + Math.random() * 2.2,
          sz: 3.5 + Math.random() * 2.5,
        });
      }
    }
    prevScoreRef.current = score;
  }, [score]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Seed static gems inside lower & upper bulb deterministically
    const lowerGems = Array.from({ length: 68 }, (_, i) => ({
      a: (i * 1.618) % 1,
      b: ((i * 2.317) % 1),
      rot: i * 0.7,
      sz: 4.5 + (i % 4) * 1.1,
    }));

    let raf = 0;
    const drawDiamond = (x: number, y: number, r: number, col: string, hi: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.82, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.82, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hi;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.42, -r * 0.15);
      ctx.lineTo(-r * 0.35, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Ambient house glow inside lower bulb
      const g = ctx.createRadialGradient(w / 2, h * 0.72, 6, w / 2, h * 0.72, 62);
      g.addColorStop(0, `${gem.glow}55`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Draw brass pillars behind glass
      const drawBrassBar = (x: number) => {
        const bg = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
        bg.addColorStop(0, '#6e5220');
        bg.addColorStop(0.5, '#f2d98d');
        bg.addColorStop(1, '#5e4418');
        ctx.fillStyle = bg;
        ctx.fillRect(x - 3, 18, 6, h - 36);
      };
      drawBrassBar(20);
      drawBrassBar(w - 20);

      // Upper glass bulb clip
      const defineUpper = () => {
        ctx.beginPath();
        ctx.moveTo(32, 22);
        ctx.bezierCurveTo(32, 82, 61, 88, 64, 108);
        ctx.lineTo(72, 108);
        ctx.bezierCurveTo(75, 88, 104, 82, 104, 22);
        ctx.closePath();
      };
      const defineLower = () => {
        ctx.beginPath();
        ctx.moveTo(64, 112);
        ctx.bezierCurveTo(61, 134, 28, 140, 28, 198);
        ctx.lineTo(108, 198);
        ctx.bezierCurveTo(108, 140, 75, 134, 72, 112);
        ctx.closePath();
      };

      // Glass interior tint
      [defineUpper, defineLower].forEach((fn) => {
        ctx.save();
        fn();
        ctx.fillStyle = 'rgba(200, 220, 255, 0.06)';
        ctx.fill();
        ctx.restore();
      });

      // Lower bulb piled glowing gems
      ctx.save();
      defineLower();
      ctx.clip();
      const fillTop = 198 - ratio * 74;
      const pileGrad = ctx.createLinearGradient(0, fillTop, 0, 198);
      pileGrad.addColorStop(0, gem.glow);
      pileGrad.addColorStop(1, gem.fill);
      ctx.fillStyle = `${gem.fill}bb`;
      ctx.beginPath();
      ctx.moveTo(22, 200);
      ctx.lineTo(22, fillTop + 8);
      ctx.quadraticCurveTo(68, fillTop - 12, 114, fillTop + 8);
      ctx.lineTo(114, 200);
      ctx.closePath();
      ctx.fill();

      lowerGems.forEach((p, idx) => {
        const py = 194 - p.a * (194 - fillTop);
        const spread = 34 * (1 - (194 - py) / 96);
        const px = 68 + (p.b - 0.5) * 2 * Math.max(12, spread);
        const shimmer = 0.72 + 0.28 * Math.sin(t * 2.2 + idx * 0.8);
        ctx.globalAlpha = shimmer;
        drawDiamond(px, py, p.sz, gem.fill, gem.highlight);
      });
      ctx.restore();

      // Occasional ambient trickling gem
      const trickY = 66 + ((t * 48) % 108);
      ctx.save();
      ctx.globalAlpha = 0.9;
      drawDiamond(68 + Math.sin(t * 5) * 1.4, trickY, 3.3, gem.glow, gem.highlight);
      ctx.restore();

      // Burst falling gems when points increase
      for (let i = fallingRef.current.length - 1; i >= 0; i--) {
        const f = fallingRef.current[i];
        f.y += f.vy;
        f.vy += 0.14;
        if (f.y > fillTop + 10) {
          fallingRef.current.splice(i, 1);
          continue;
        }
        drawDiamond(68 + (f.x - 68) * Math.max(0.2, (112 - Math.min(112, f.y)) / 80), f.y, f.sz, gem.glow, '#ffffff');
      }

      // Upper bulb sparse remaining gems
      ctx.save();
      defineUpper();
      ctx.clip();
      const rem = Math.max(6, Math.round((1 - ratio) * 28));
      for (let i = 0; i < rem; i++) {
        const px = 48 + (i * 17) % 40;
        const py = 86 - Math.floor(i / 4) * 7;
        ctx.globalAlpha = 0.68;
        drawDiamond(px, py, 3.6, gem.fill, gem.highlight);
      }
      ctx.restore();

      // Blown glass outline & specular reflections
      [defineUpper, defineLower].forEach((fn) => {
        ctx.save();
        fn();
        ctx.strokeStyle = 'rgba(234, 210, 143, 0.52)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      });

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(41, 34);
      ctx.quadraticCurveTo(42, 66, 56, 86);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(42, 152);
      ctx.quadraticCurveTo(36, 174, 38, 190);
      ctx.stroke();

      // Ornate top & bottom brass caps
      const drawCap = (y: number) => {
        const cg = ctx.createLinearGradient(10, y, w - 10, y);
        cg.addColorStop(0, '#6e5220');
        cg.addColorStop(0.5, '#f2d98d');
        cg.addColorStop(1, '#5e4418');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.roundRect(12, y, w - 24, 14, 4);
        ctx.fill();
        ctx.strokeStyle = '#3b2b0e';
        ctx.lineWidth = 1;
        ctx.stroke();
      };
      drawCap(10);
      drawCap(196);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ratio, gem]);

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        padding: '22px 16px 20px',
        borderRadius: 6,
        border: `1px solid ${active ? 'var(--gold-bright)' : 'rgba(201,162,75,0.24)'}`,
        background: active
          ? 'linear-gradient(180deg, rgba(201,162,75,0.14) 0%, rgba(13,16,29,0.92) 100%)'
          : 'linear-gradient(180deg, rgba(21,26,46,0.72) 0%, rgba(11,13,23,0.9) 100%)',
        color: 'var(--text-main)',
        textAlign: 'center',
        transition: 'transform 220ms ease, border-color 220ms ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img
          src={`${BASE}images/crest-${houseId}.webp`}
          alt={`${meta.name} crest`}
          style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: 4, border: '1px solid rgba(201,162,75,0.35)' }}
        />
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.96rem', fontWeight: 700, color: '#f8f2e4' }}>
          {meta.name}
        </span>
      </div>

      <canvas ref={canvasRef} width={136} height={220} style={{ width: 136, height: 220, display: 'block' }} />

      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 700, color: '#f6e1a4', lineHeight: 1 }}>
          {score}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginTop: 4 }}>
          {gem.gemName} · {active ? 'Active Theme' : 'Adopt House'}
        </div>
      </div>
    </button>
  );
};

export const HouseHourglasses: React.FC = () => {
  const { house, setHouse, points } = useWizard();
  const maxScore = Math.max(460, ...Object.values(points));
  const houses: PlayableHouse[] = ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'];

  return (
    <section aria-labelledby="house-cup-heading" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto' }}>
        <span className="eyebrow">◆ The Great Hall Hourglasses ◆</span>
        <h2 id="house-cup-heading" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', marginTop: 8, color: '#f8f2e4' }}>
          The House Cup Standings
        </h2>
        <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: '0.98rem' }}>
          Select any vessel to shift the site&apos;s House palette and wand-spark hue. Duels, Sorting, and hidden discoveries drop fresh gems into your House hourglass.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
        {houses.map((h) => (
          <HourglassVessel
            key={h}
            houseId={h}
            score={points[h]}
            maxScore={maxScore}
            active={house === h}
            onSelect={() => setHouse(h)}
          />
        ))}
      </div>
    </section>
  );
};
