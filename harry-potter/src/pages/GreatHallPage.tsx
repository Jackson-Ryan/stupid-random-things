import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, Flame, Map, Newspaper, Shield, Sparkles, Swords, Wand2 } from 'lucide-react';
import { HOUSE_META, PlayableHouse, useWizard } from '../context/WizardContext';
import { soundEngine } from '../audio/soundEngine';

type Weather = 'starlight' | 'storm' | 'snow' | 'dawn';

interface Props {
  onNavigate: (path: string) => void;
}

const PORTALS = [
  { path: '/marauders-map', title: "Marauder's Map", desc: 'Unfold living parchment with 22+ characters walking Hogwarts in real time, footsteps, and secret passages.', icon: Map, accent: '#d4af37' },
  { path: '/wands', title: '3D Wand Vault', desc: 'Scroll smoothly through 24 custom Three.js sculpted wands, drag 360°, and fire signature spells from their tips.', icon: Wand2, accent: '#ff6b52' },
  { path: '/encyclopedia', title: 'The Grand Codex', desc: 'Instant search across 177 characters, castable spells, beasts, potions, Hogwarts locations & Horcruxes.', icon: BookOpen, accent: '#60a5fa' },
  { path: '/magic-lab', title: 'Arcane Web-Tech Lab', desc: 'Voice spells, WebGL2 Pensieve fluid, Mirror of Erised webcam tracking, EyeDropper cauldron & multi-window portals.', icon: Sparkles, accent: '#c084fc' },
  { path: '/sorting', title: 'Sorting Hat & Patronus', desc: 'Claim your House theme, download a personalized Hogwarts Acceptance Letter PNG, and reveal your Patronus.', icon: Compass, accent: '#facc15' },
  { path: '/prophet', title: 'Daily Prophet & Timeline', desc: 'Read wizarding broadsheets with animated moving photos and trace history from 990 AD to 2017.', icon: Newspaper, accent: '#e5d4b0' },
  { path: '/duelling', title: 'Duelling Club Arena', desc: 'Face Draco, Snape, Bellatrix, or Voldemort with animated spell clashes and Priori Incantatem beams.', icon: Swords, accent: '#39ff6d' },
];

export const GreatHallPage: React.FC<Props> = ({ onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { house, setHouse, points } = useWizard();
  const [weather, setWeather] = useState<Weather>('starlight');
  const weatherRef = useRef<Weather>('starlight');
  weatherRef.current = weather;

  // Floating Candles + Enchanted Ceiling Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      canvas.height = canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.85,
      r: 0.7 + Math.random() * 1.9,
      p: Math.random() * Math.PI * 2,
    }));
    const candles = Array.from({ length: 28 }, (_, i) => ({
      x: (i + 0.5) / 28 + (Math.random() - 0.5) * 0.025,
      y: 0.16 + Math.random() * 0.55,
      h: 22 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 0.7,
    }));
    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 0.5 + Math.random() * 1.6,
      v: 0.001 + Math.random() * 0.0024,
    }));

    let raf = 0;
    let lightning = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      const mode = weatherRef.current;

      // Sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (mode === 'dawn') {
        bg.addColorStop(0, '#2a2245');
        bg.addColorStop(0.55, '#8c4b32');
        bg.addColorStop(1, '#120b0d');
      } else if (mode === 'storm') {
        bg.addColorStop(0, '#07090f');
        bg.addColorStop(0.7, '#151925');
        bg.addColorStop(1, '#08060c');
      } else if (mode === 'snow') {
        bg.addColorStop(0, '#0a1224');
        bg.addColorStop(0.7, '#1a2740');
        bg.addColorStop(1, '#08090e');
      } else {
        bg.addColorStop(0, '#05040b');
        bg.addColorStop(0.65, '#130e24');
        bg.addColorStop(1, '#09070d');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Storm lightning
      if (mode === 'storm') {
        if (Math.random() < 0.006) lightning = 1.0;
        if (lightning > 0) {
          ctx.fillStyle = `rgba(210, 230, 255, ${lightning * 0.35})`;
          ctx.fillRect(0, 0, w, h);
          lightning *= 0.88;
        }
      }

      // Twinkling stars
      if (mode !== 'dawn') {
        stars.forEach((s) => {
          const alpha = (0.35 + Math.sin(t * 2 + s.p) * 0.35) * (mode === 'storm' ? 0.35 : 1);
          ctx.fillStyle = `rgba(255, 244, 214, ${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Snowfall or Rain
      if (mode === 'snow') {
        ctx.fillStyle = 'rgba(240,248,255,0.75)';
        flakes.forEach((f) => {
          f.y = (f.y + f.v) % 1;
          ctx.beginPath();
          ctx.arc(((f.x + Math.sin(t + f.s * 3) * 0.015) % 1) * w, f.y * h, f.s * 1.9, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (mode === 'storm') {
        ctx.strokeStyle = 'rgba(180,210,255,0.28)';
        ctx.lineWidth = 1.3;
        flakes.forEach((f) => {
          f.y = (f.y + f.v * 7) % 1;
          ctx.beginPath();
          ctx.moveTo(f.x * w, f.y * h);
          ctx.lineTo(f.x * w - 6, f.y * h + 22);
          ctx.stroke();
        });
      }

      // Floating Hogwarts Candles
      candles.forEach((c) => {
        const cx = c.x * w;
        const cy = c.y * h + Math.sin(t * c.speed + c.phase) * 14;
        const glow = ctx.createRadialGradient(cx, cy - c.h * 0.55, 2, cx, cy - c.h * 0.55, 34);
        glow.addColorStop(0, 'rgba(255, 224, 130, 0.52)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy - c.h * 0.55, 34, 0, Math.PI * 2);
        ctx.fill();

        // Wax body
        ctx.fillStyle = '#f4ead2';
        ctx.fillRect(cx - 4, cy - c.h * 0.4, 8, c.h);
        // Flickering flame
        const flH = 12 + Math.sin(t * 14 + c.phase) * 2.6;
        ctx.fillStyle = '#ffcb47';
        ctx.beginPath();
        ctx.ellipse(cx, cy - c.h * 0.4 - flH * 0.5, 3.8, flH * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff9e0';
        ctx.beginPath();
        ctx.ellipse(cx, cy - c.h * 0.4 - 4, 2, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const maxPts = Math.max(1, ...Object.values(points));
  const houses: PlayableHouse[] = ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'];

  return (
    <div className="page-shell">
      {/* Enchanted Ceiling Hero */}
      <section style={{ position: 'relative', minHeight: 'clamp(420px, 60vh, 580px)', display: 'flex', alignItems: 'center', overflow: 'hidden', borderBottom: '1px solid var(--border-gold)' }}>
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} aria-hidden="true" />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,6,13,0.18) 0%, rgba(9,8,13,0.86) 100%)' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 56, paddingBottom: 48, textAlign: 'center' }}>
          <span className="pill" style={{ marginBottom: 16 }}>
            <Flame size={12} /> Enchanted Great Hall Ceiling · Active Theme: {HOUSE_META[house].name}
          </span>
          <h1 className="display-title" style={{ fontSize: 'clamp(2.3rem, 6vw, 4.6rem)', lineHeight: 1.06, marginBottom: 16 }}>
            The Hogwarts Codex
          </h1>
          <p style={{ margin: '0 auto 28px', maxWidth: 680, fontSize: 'clamp(1.06rem, 2vw, 1.32rem)', color: '#e6d7b6', fontFamily: 'var(--font-fell)', fontStyle: 'italic' }}>
            “Hogwarts will always be there to welcome you home.” Step beneath floating candles, unfold the Marauder&apos;s Map, inspect twenty-four 3D wands, and experiment with real browser magic.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
            <button type="button" className="gold-btn" onClick={() => onNavigate('/marauders-map')}>
              <Map size={15} /> Open Marauder&apos;s Map
            </button>
            <button type="button" className="gold-btn" onClick={() => onNavigate('/wands')}>
              <Wand2 size={15} /> Scroll 3D Wands
            </button>
            <button type="button" className="ghost-btn" onClick={() => onNavigate('/magic-lab')}>
              <Sparkles size={15} /> Try Arcane Web-Tech Lab
            </button>
          </div>

          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', padding: 5, borderRadius: 999, background: 'rgba(10,8,15,0.65)', border: '1px solid var(--border-subtle)' }}>
            {(['starlight', 'storm', 'snow', 'dawn'] as Weather[]).map((w) => (
              <button
                key={w}
                type="button"
                className={`ghost-btn ${weather === w ? 'active' : ''}`}
                style={{ border: 'none', padding: '5px 12px', textTransform: 'capitalize' }}
                onClick={() => {
                  setWeather(w);
                  soundEngine.playHover();
                }}
              >
                {w === 'starlight' ? '✦ Starlight' : w === 'storm' ? '⚡ Thunderstorm' : w === 'snow' ? '❄ Snowfall' : '☼ Dawn'}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 36 }}>
        {/* Live Portal Grid */}
        <section>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 18, color: 'var(--accent-bright)' }}>Explore the Castle Wings</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 18 }}>
            {PORTALS.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.path}
                  type="button"
                  className="ornate-card"
                  style={{
                    padding: 24,
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    color: 'inherit',
                  }}
                  onClick={() => onNavigate(p.path)}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      display: 'grid',
                      placeItems: 'center',
                      background: `color-mix(in srgb, ${p.accent} 18%, #120e18)`,
                      border: `1px solid color-mix(in srgb, ${p.accent} 45%, transparent)`,
                      color: p.accent,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.16rem' }}>{p.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.96rem', lineHeight: 1.5 }}>{p.desc}</p>
                  <span style={{ marginTop: 'auto', paddingTop: 4, fontFamily: 'var(--font-heading)', fontSize: '0.74rem', letterSpacing: '0.08em', color: p.accent }}>
                    ENTER WING →
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* House Cup Hourglasses & Theme Switcher */}
        <section className="ornate-card" style={{ padding: 26 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', color: 'var(--accent-bright)' }}>
                <Shield size={18} style={{ verticalAlign: -3, marginRight: 8 }} />
                House Cup Hourglasses
              </h2>
              <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Click any House below to shift the entire site&apos;s palette and wand spark color. Win duels &amp; uncover secrets to earn points!
              </p>
            </div>
            <span className="pill">Full Moon Watch: Waxing Gibbous</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
            {houses.map((h) => {
              const meta = HOUSE_META[h];
              const pct = Math.min(100, (points[h] / maxPts) * 100);
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHouse(h)}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    border: `1px solid ${house === h ? meta.color : 'rgba(255,255,255,0.1)'}`,
                    background: 'rgba(10, 8, 14, 0.55)',
                    textAlign: 'left',
                    color: 'inherit',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.94rem' }}>
                      {meta.crest} {meta.name}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem', color: meta.color }}>
                      {points[h]} pts
                    </span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: meta.color, boxShadow: `0 0 12px ${meta.color}`, transition: 'width 500ms ease' }} />
                  </div>
                  <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{meta.motto}</p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
