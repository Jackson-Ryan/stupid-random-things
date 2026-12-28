import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Map, Newspaper, Sparkles, Wand2 } from 'lucide-react';
import { HOUSE_META, useWizard } from '../context/WizardContext';
import { soundEngine } from '../audio/soundEngine';
import { HouseHourglasses } from '../components/HouseHourglasses';

const BASE = import.meta.env.BASE_URL;
type Weather = 'starlight' | 'storm' | 'snow' | 'dawn';

interface Props {
  onNavigate: (path: string) => void;
}

const FOUR_WINGS = [
  {
    path: '/encyclopedia',
    eyebrow: '169 Illustrated Entries',
    title: 'Wizarding Index',
    desc: 'Characters, castable spells with wand glyphs, beasts, potions, landmarks, Deathly Hallows & Horcruxes.',
    image: `${BASE}images/wing-codex.webp`,
  },
  {
    path: '/magic-lab',
    eyebrow: 'Browser Magic',
    title: 'Room of Requirement',
    desc: 'Voice spells, WebGL2 Pensieve fluid, Mirror of Erised webcam tracking, EyeDropper cauldron & cross-window portals.',
    image: `${BASE}images/wing-arcane-lab.webp`,
  },
  {
    path: '/sorting',
    eyebrow: 'Ceremony & Letter',
    title: 'Sorting Hat & Patronus',
    desc: 'Discover your true House, reveal your corporeal Patronus constellation, and download your Hogwarts Letter.',
    image: `${BASE}images/wing-sorting.webp`,
  },
  {
    path: '/duelling',
    eyebrow: 'Win House Points',
    title: 'Duelling Club',
    desc: 'Challenge Draco, Snape, Bellatrix, or Voldemort with hotkeys, Shield Charms & Priori Incantatem clashes.',
    image: `${BASE}images/wing-duelling.webp`,
  },
];

export const GreatHallPage: React.FC<Props> = ({ onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { house } = useWizard();
  const [weather, setWeather] = useState<Weather>('starlight');
  const weatherRef = useRef<Weather>('starlight');
  weatherRef.current = weather;

  // Ambient drifting embers & weather strictly framed in outer/upper sky margins (never crossing center headline!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const embers = Array.from({ length: 42 }, (_, i) => ({
      // Keep particles in top sky (< 26%) or far left/right edges (< 18% or > 82%)
      x: i % 3 === 0 ? Math.random() : i % 2 === 0 ? Math.random() * 0.16 : 0.84 + Math.random() * 0.16,
      y: i % 3 === 0 ? Math.random() * 0.24 : Math.random() * 0.9,
      r: 0.9 + Math.random() * 1.9,
      p: Math.random() * Math.PI * 2,
      vy: 0.0002 + Math.random() * 0.0004,
    }));
    const snow = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 0.6 + Math.random() * 1.6,
      v: 0.001 + Math.random() * 0.0022,
    }));

    let raf = 0;
    let lightning = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const mode = weatherRef.current;

      ctx.clearRect(0, 0, w, h);

      if (mode === 'storm') {
        ctx.fillStyle = 'rgba(10, 14, 28, 0.28)';
        ctx.fillRect(0, 0, w, h);
        if (Math.random() < 0.005) lightning = 0.7;
        if (lightning > 0) {
          ctx.fillStyle = `rgba(215, 232, 255, ${lightning * 0.25})`;
          ctx.fillRect(0, 0, w, h);
          lightning *= 0.88;
        }
        ctx.strokeStyle = 'rgba(186, 214, 255, 0.25)';
        ctx.lineWidth = 1.2;
        snow.forEach((f) => {
          f.y = (f.y + f.v * 6) % 1;
          ctx.beginPath();
          ctx.moveTo(f.x * w, f.y * h);
          ctx.lineTo(f.x * w - 5, f.y * h + 18);
          ctx.stroke();
        });
      } else if (mode === 'snow') {
        ctx.fillStyle = 'rgba(240, 248, 255, 0.68)';
        snow.forEach((f) => {
          f.y = (f.y + f.v) % 1;
          ctx.beginPath();
          ctx.arc(((f.x + Math.sin(t + f.s * 3) * 0.012) % 1) * w, f.y * h, f.s * 1.4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (mode === 'dawn') {
        const dg = ctx.createLinearGradient(0, 0, 0, h);
        dg.addColorStop(0, 'rgba(224, 152, 74, 0.16)');
        dg.addColorStop(1, 'transparent');
        ctx.fillStyle = dg;
        ctx.fillRect(0, 0, w, h);
      }

      // Soft warm golden embers framed cleanly away from text center
      embers.forEach((e) => {
        e.y = (e.y - e.vy + 1) % 1;
        const alpha = (0.35 + 0.45 * Math.sin(t * 2 + e.p));
        const px = (e.x + Math.sin(t * 0.8 + e.p) * 0.01) * w;
        const py = e.y * h;
        const g = ctx.createRadialGradient(px, py, 0.5, px, py, e.r * 5);
        g.addColorStop(0, `rgba(255, 224, 140, ${alpha})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, e.r * 5, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="page-shell">
      {/* FULL-BLEED EDITORIAL HERO — Immediate Impression, Zero Modal Blocker */}
      <section
        style={{
          position: 'relative',
          minHeight: 'clamp(540px, 78vh, 720px)',
          display: 'flex',
          alignItems: 'flex-end',
          overflow: 'hidden',
          borderBottom: '1px solid var(--gold-line)',
        }}
      >
        <img
          src={`${BASE}images/hero-great-hall.webp`}
          alt="Candlelit Hogwarts Great Hall under a starry enchanted ceiling"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 35%',
            animation: 'kenBurns 28s ease-in-out infinite',
          }}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        />
        {/* Deep calm editorial scrim preserving crisp AA+ contrast */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(11,13,23,0.92) 0%, rgba(11,13,23,0.68) 48%, rgba(11,13,23,0.28) 100%), linear-gradient(180deg, rgba(11,13,23,0.34) 0%, rgba(11,13,23,0.16) 45%, rgba(11,13,23,0.97) 100%)',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 96, paddingBottom: 62 }}>
          <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <span className="eyebrow">
              ◆ Welcome Home · {HOUSE_META[house].name} Edition ◆
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.6rem, 5.8vw, 4.7rem)',
                lineHeight: 1.05,
                letterSpacing: '0.05em',
                color: '#faf4e6',
                textShadow: '0 8px 34px rgba(0,0,0,0.6)',
              }}
            >
              The Hogwarts Codex
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: 'clamp(1.22rem, 2.2vw, 1.5rem)',
                color: '#e6d8b5',
                lineHeight: 1.45,
              }}
            >
              “Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.”
            </p>
            <p style={{ fontSize: '1rem', color: '#d4d0c6', maxWidth: 560, lineHeight: 1.65 }}>
              Unfold a living Marauder&apos;s Map, inspect twenty-four museum-grade 3D wands with HDRI lighting &amp; Core X-Ray, browse 169 illustrated Wizarding Index entries, and awaken real orchestral music.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
              <button type="button" className="gold-btn" onClick={() => onNavigate('/marauders-map')}>
                <Map size={15} /> Unfold Marauder&apos;s Map
              </button>
              <button type="button" className="ghost-btn" style={{ padding: '12px 22px' }} onClick={() => onNavigate('/wands')}>
                <Wand2 size={15} /> Enter 3D Wand Vault
              </button>
            </div>

            {/* Subtle Enchanted Ceiling Atmosphere Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Ceiling:
              </span>
              {(['starlight', 'storm', 'snow', 'dawn'] as Weather[]).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => { setWeather(w); soundEngine.playHover(); }}
                  style={{
                    background: weather === w ? 'rgba(201,162,75,0.18)' : 'transparent',
                    border: `1px solid ${weather === w ? 'var(--gold-bright)' : 'rgba(238,233,222,0.18)'}`,
                    color: weather === w ? 'var(--gold-bright)' : '#d4d0c6',
                    borderRadius: 2,
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-heading)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 68, marginTop: 56 }}>
        {/* 2-COLUMN FEATURED SPOTLIGHT (Marauder's Map + 3D Wand Vault) */}
        <section>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <span className="eyebrow">◆ Signature Experiences ◆</span>
            <h2 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', marginTop: 8 }}>Flagship Castle Wings</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 24 }}>
            <button
              type="button"
              className="editorial-card"
              onClick={() => onNavigate('/marauders-map')}
            >
              <img src={`${BASE}images/wing-marauders-map.webp`} alt="Unfolding antique sepia castle floorplan" />
              <div className="editorial-scrim" />
              <div className="editorial-card-body">
                <span className="eyebrow">Living Parchment · 22+ Characters</span>
                <h3>The Marauder&apos;s Map</h3>
                <p>Open the 3D tri-fold vellum cover to trace secret passages, moving footsteps, paw prints, and live locations across Hogwarts.</p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--gold-bright)', fontFamily: 'var(--font-heading)', fontSize: '0.74rem', letterSpacing: '0.12em', marginTop: 6 }}>
                  SOLEMNLY SWEAR <ArrowRight size={14} />
                </span>
              </div>
            </button>

            <button
              type="button"
              className="editorial-card"
              onClick={() => onNavigate('/wands')}
            >
              <img src={`${BASE}images/wing-wands.webp`} alt="Ornate hand-carved wooden magic wands on dark velvet" />
              <div className="editorial-scrim" />
              <div className="editorial-card-body">
                <span className="eyebrow">Ollivanders Studio · 24 Sculpted Wands</span>
                <h3>The 3D Wand Vault</h3>
                <p>Orbit museum-grade Three.js wands with PBR wood grains, RoomEnvironment reflections, Core X-Ray filaments, and live spell beams.</p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--gold-bright)', fontFamily: 'var(--font-heading)', fontSize: '0.74rem', letterSpacing: '0.12em', marginTop: 6 }}>
                  INSPECT COLLECTION <ArrowRight size={14} />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* REAL BRASS & GLASS HOUSE CUP HOURGLASSES */}
        <HouseHourglasses />

        {/* BALANCED 4-CARD WING GALLERY (4-up desktop, 2x2 tablet, 1-up mobile — ZERO orphan cards!) */}
        <section>
          <div className="gold-divider"><span>◆ Explore Further Wings ◆</span></div>
          <div className="wings-four-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 20, marginTop: 28 }}>
            {FOUR_WINGS.map((w) => (
              <button
                key={w.path}
                type="button"
                className="editorial-card"
                style={{ aspectRatio: '4 / 5' }}
                onClick={() => onNavigate(w.path)}
              >
                <img src={w.image} alt={w.title} />
                <div className="editorial-scrim" style={{ background: 'linear-gradient(180deg, rgba(11,13,23,0.12) 15%, rgba(11,13,23,0.72) 60%, rgba(11,13,23,0.96) 100%)' }} />
                <div className="editorial-card-body" style={{ padding: '22px 20px' }}>
                  <span className="eyebrow" style={{ fontSize: '10px' }}>{w.eyebrow}</span>
                  <h3 style={{ fontSize: '1.18rem' }}>{w.title}</h3>
                  <p style={{ fontSize: '0.88rem', WebkitLineClamp: 3 }}>{w.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* DEDICATED FULL-BLEED BANNER BAND: THE DAILY PROPHET */}
        <section
          style={{
            position: 'relative',
            borderRadius: 4,
            overflow: 'hidden',
            border: '1px solid var(--gold-line)',
            minHeight: 310,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <img
            src={`${BASE}images/wing-prophet.webp`}
            alt="Vintage wizarding broadsheets beside brass pocket watch and wax seal"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, rgba(11,13,23,0.96) 0%, rgba(11,13,23,0.82) 52%, rgba(11,13,23,0.34) 100%)',
            }}
          />
          <div style={{ position: 'relative', zIndex: 2, padding: '44px 40px', maxWidth: 600, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="eyebrow">
              <Newspaper size={12} /> Evening Owl Post · Broadsheet &amp; Archive
            </span>
            <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.4rem)', color: '#faf4e6' }}>
              The Daily Prophet &amp; Wizarding Timeline
            </h2>
            <p style={{ color: '#d7d2c6', fontSize: '0.98rem', lineHeight: 1.65 }}>
              Read authentic multi-column newsprint editions featuring animated vintage sepia moving photographs — then walk through every defining milestone from 990 AD to Platform 9¾ in 2017.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
              <button type="button" className="gold-btn" onClick={() => onNavigate('/prophet')}>
                Read Today&apos;s Edition <ArrowRight size={14} />
              </button>
              <button type="button" className="ghost-btn" onClick={() => onNavigate('/magic-lab')}>
                <Sparkles size={14} /> Visit Arcane Lab
              </button>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        @media (max-width: 1120px) {
          .wings-four-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 600px) {
          .wings-four-grid { grid-template-columns: 1fr !important; }
          .wings-four-grid .editorial-card { aspect-ratio: 16 / 10 !important; }
        }
      `}</style>
    </div>
  );
};
