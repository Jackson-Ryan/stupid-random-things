import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Footprints, Moon, Pause, Play, RotateCcw, Search, ZoomIn, ZoomOut } from 'lucide-react';
import {
  MAP_CHARACTERS,
  MAP_CORRIDORS,
  MAP_HEIGHT,
  MAP_ROOMS,
  MAP_WIDTH,
  MapCharacter,
  SECRET_PASSAGES,
} from '../data/maraudersMap';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

const BASE = import.meta.env.BASE_URL;

interface StepPrint {
  x: number;
  y: number;
  angle: number;
  left: boolean;
  born: number;
  color: string;
  kind: MapCharacter['footprint'];
}

interface CharRuntime {
  ch: MapCharacter;
  segIdx: number;
  segT: number;
  x: number;
  y: number;
  angle: number;
  stepDist: number;
  nextLeft: boolean;
  prints: StepPrint[];
}

function nearestRoomName(x: number, y: number): string {
  for (const r of MAP_ROOMS) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.name;
  }
  return 'Castle Corridors';
}

export const MaraudersMapPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { discoverSecret } = useWizard();
  const [unlocked, setUnlocked] = useState(false);
  const [opening, setOpening] = useState(false);
  const [showPassages, setShowPassages] = useState(true);
  const [nightWatch, setNightWatch] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [search, setSearch] = useState('');
  const [followId, setFollowId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>('harry');
  const [zoom, setZoom] = useState(0.54);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [liveStatus, setLiveStatus] = useState<Record<string, string>>({});

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef<{ active: boolean; lx: number; ly: number }>({ active: false, lx: 0, ly: 0 });
  const speedRef = useRef(speed);
  const followRef = useRef(followId);
  const nightRef = useRef(nightWatch);
  const zoomRef = useRef(zoom);
  speedRef.current = speed;
  followRef.current = followId;
  nightRef.current = nightWatch;
  zoomRef.current = zoom;

  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get('follow');
    if (f && MAP_CHARACTERS.some((c) => c.id === f)) {
      setFollowId(f);
      setSelectedId(f);
    }
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const states: CharRuntime[] = MAP_CHARACTERS.map((ch) => ({
      ch,
      segIdx: 0,
      segT: Math.random() * 0.6,
      x: ch.route[0][0],
      y: ch.route[0][1],
      angle: 0,
      stepDist: 0,
      nextLeft: true,
      prints: [],
    }));

    let last = performance.now();
    let statusTick = 0;
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.08, (now - last) / 1000) * speedRef.current;
      last = now;
      ctx.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

      states.forEach((st) => {
        const a = st.ch.route[st.segIdx];
        const b = st.ch.route[(st.segIdx + 1) % st.ch.route.length];
        const segLen = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
        st.segT += (st.ch.speed * dt) / segLen;
        if (st.segT >= 1) {
          st.segT -= 1;
          st.segIdx = (st.segIdx + 1) % st.ch.route.length;
        }
        const na = st.ch.route[st.segIdx];
        const nb = st.ch.route[(st.segIdx + 1) % st.ch.route.length];
        const nx = na[0] + (nb[0] - na[0]) * st.segT;
        const ny = na[1] + (nb[1] - na[1]) * st.segT;
        const angle = Math.atan2(nb[1] - na[1], nb[0] - na[0]);
        st.stepDist += Math.hypot(nx - st.x, ny - st.y);
        st.x = nx;
        st.y = ny;
        st.angle = angle;

        const stride = st.ch.footprint === 'giant' ? 28 : st.ch.footprint === 'paw' ? 16 : 20;
        if (st.stepDist >= stride) {
          st.stepDist = 0;
          const side = st.nextLeft ? -6 : 6;
          st.nextLeft = !st.nextLeft;
          st.prints.push({
            x: st.x + Math.cos(angle + Math.PI / 2) * side,
            y: st.y + Math.sin(angle + Math.PI / 2) * side,
            angle,
            left: !st.nextLeft,
            born: now,
            color: st.ch.color,
            kind: st.ch.footprint,
          });
          if (st.prints.length > 11) st.prints.shift();
        }

        // Trailing sepia ink footsteps
        st.prints.forEach((p) => {
          const age = (now - p.born) / 1000;
          const alpha = Math.max(0, 1 - age / 9);
          if (alpha <= 0) return;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = alpha * (nightRef.current ? 0.92 : 0.78);
          ctx.fillStyle = nightRef.current ? '#f0d380' : '#3d2410';
          if (p.kind === 'paw') {
            ctx.beginPath();
            ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
            ctx.arc(4, -3, 1.5, 0, Math.PI * 2);
            ctx.arc(4.5, 0, 1.5, 0, Math.PI * 2);
            ctx.arc(4, 3, 1.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'float') {
            ctx.strokeStyle = nightRef.current ? '#d8b4fe' : '#52341c';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI * 2);
            ctx.stroke();
          } else if (p.kind === 'talon') {
            ctx.fillStyle = '#c2410c';
            ctx.beginPath();
            ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const sc = p.kind === 'giant' ? 1.7 : 1;
            ctx.beginPath();
            ctx.ellipse(2 * sc, 0, 5.2 * sc, 2.7 * sc, 0, 0, Math.PI * 2);
            ctx.ellipse(-4 * sc, 0, 2.5 * sc, 2.3 * sc, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });

        // Night Watch lantern glow
        if (nightRef.current) {
          const halo = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, 96);
          halo.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
          halo.addColorStop(1, 'transparent');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 96, 0, Math.PI * 2);
          ctx.fill();
        }

        // Character dot
        ctx.fillStyle = st.ch.color;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.ch.id === followRef.current ? 11.5 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = nightRef.current ? '#fff3cf' : '#2c1b0e';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Scroll ink banner ribbon (compact & crisp)
        ctx.save();
        ctx.font = 'italic bold 14.5px "IM Fell English", Georgia, serif';
        const label = st.ch.name;
        const tw = ctx.measureText(label).width;
        const rx = st.x - tw / 2 - 10;
        const ry = st.y - 34;
        ctx.fillStyle = nightRef.current ? 'rgba(13, 16, 29, 0.94)' : 'rgba(244, 232, 203, 0.95)';
        ctx.strokeStyle = st.ch.id === followRef.current ? '#c9a24b' : '#573a1d';
        ctx.lineWidth = st.ch.id === followRef.current ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.roundRect(rx, ry, tw + 20, 22, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = nightRef.current ? '#f7df94' : '#26170b';
        ctx.textAlign = 'center';
        ctx.fillText(label, st.x, ry + 16);
        ctx.restore();
      });

      if (followRef.current && viewportRef.current) {
        const target = states.find((s) => s.ch.id === followRef.current);
        if (target) {
          const vr = viewportRef.current.getBoundingClientRect();
          const tx = vr.width / 2 - target.x * zoomRef.current;
          const ty = vr.height / 2 - target.y * zoomRef.current;
          setPan((p) => ({ x: p.x + (tx - p.x) * 0.08, y: p.y + (ty - p.y) * 0.08 }));
        }
      }

      statusTick += 1;
      if (statusTick % 45 === 0) {
        const next: Record<string, string> = {};
        states.forEach((s) => { next[s.ch.id] = nearestRoomName(s.x, s.y); });
        setLiveStatus(next);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [unlocked]);

  const filteredChars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MAP_CHARACTERS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.title.toLowerCase().includes(q));
  }, [search]);

  const selectedChar = MAP_CHARACTERS.find((c) => c.id === selectedId);

  const handleUnlock = () => {
    soundEngine.playParchment();
    setOpening(true);
    window.setTimeout(() => {
      setUnlocked(true);
      setOpening(false);
      discoverSecret('marauders-map-opened', "Opened the Marauder's Map", 20);
    }, 680);
  };

  const handleMischiefManaged = () => {
    soundEngine.playParchment();
    setUnlocked(false);
    setFollowId(null);
  };

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 28, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/wing-marauders-map.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content">
          <span className="eyebrow">◆ Moony, Wormtail, Padfoot &amp; Prongs ◆</span>
          <h1>The Marauder&apos;s Map</h1>
          <p>Unfold real aged vellum parchment to inspect every corridor, seven secret passages, and twenty-two animated inhabitants roaming Hogwarts in real time.</p>
        </div>
      </section>

      <div className="container">
        {!unlocked ? (
          /* 3D Tri-Fold Parchment Cover */
          <div className={`trifold-stage ${opening ? 'opening' : ''}`}>
            <div className="trifold-panel trifold-left">
              <div style={{ border: '2px double rgba(74,48,22,0.55)', padding: '44px 20px', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.72rem', letterSpacing: '0.18em', color: '#5c3b1b' }}>
                  HOGWARTS SCHOOL
                </span>
                <p style={{ fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '1.08rem', color: '#3b2410', lineHeight: 1.6 }}>
                  “Messrs Moony, Wormtail, Padfoot, and Prongs, Purveyors of Aids to Magical Mischief-Makers…”
                </p>
                <div style={{ width: 64, height: 1, background: '#6e4c24', margin: '8px auto' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#5e4021' }}>7 Secret Passages</span>
              </div>
            </div>

            <div className="trifold-panel trifold-center">
              <div style={{ border: '3px double rgba(74,48,22,0.68)', padding: '42px 28px', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.74rem', letterSpacing: '0.24em', color: '#6b4722' }}>
                  ◆ PROUDLY PRESENT ◆
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.9rem, 3.6vw, 2.8rem)', color: '#2b190b', lineHeight: 1.12 }}>
                  THE MARAUDER&apos;S MAP
                </h2>
                <p style={{ fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '1.08rem', color: '#4d3218', maxWidth: 340 }}>
                  Speak the incantation to unfold the castle and reveal everyone moving within its walls.
                </p>
                <button
                  type="button"
                  onClick={handleUnlock}
                  style={{
                    marginTop: 10,
                    padding: '13px 26px',
                    borderRadius: 3,
                    border: '2px solid #3f2812',
                    background: '#2b190b',
                    color: '#f6e7c4',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 10px 26px rgba(34,20,8,0.35)',
                  }}
                >
                  <Footprints size={16} /> I Solemnly Swear That I Am Up To No Good
                </button>
              </div>
            </div>

            <div className="trifold-panel trifold-right">
              <div style={{ border: '2px double rgba(74,48,22,0.55)', padding: '44px 20px', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.72rem', letterSpacing: '0.18em', color: '#5c3b1b' }}>
                  NOCTURNAL CHARTER
                </span>
                <p style={{ fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '1.08rem', color: '#3b2410', lineHeight: 1.6 }}>
                  “Keep a sharp eye out for Argus Filch, Mrs. Norris, and curious footsteps near the Shrieking Shack.”
                </p>
                <div style={{ width: 64, height: 1, background: '#6e4c24', margin: '8px auto' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#5e4021' }}>22 Living Trackers</span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 20, alignItems: 'start' }} className="map-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button type="button" className={`ghost-btn ${showPassages ? 'active' : ''}`} onClick={() => setShowPassages((v) => !v)}>
                    <Eye size={13} /> Passages
                  </button>
                  <button type="button" className={`ghost-btn ${nightWatch ? 'active' : ''}`} onClick={() => setNightWatch((v) => !v)}>
                    <Moon size={13} /> Night Watch
                  </button>
                  <button type="button" className={`ghost-btn ${speed === 0 ? 'active' : ''}`} onClick={() => setSpeed((s) => (s === 0 ? 1 : 0))}>
                    {speed === 0 ? <Play size={13} /> : <Pause size={13} />} {speed === 0 ? 'Resume' : 'Pause'}
                  </button>
                  {[1, 2, 4].map((v) => (
                    <button key={v} type="button" className={`ghost-btn ${speed === v ? 'active' : ''}`} onClick={() => setSpeed(v)}>
                      {v}×
                    </button>
                  ))}
                  <button type="button" className="ghost-btn" onClick={() => setZoom((z) => Math.min(1.25, z + 0.14))} aria-label="Zoom in"><ZoomIn size={13} /></button>
                  <button type="button" className="ghost-btn" onClick={() => setZoom((z) => Math.max(0.32, z - 0.14))} aria-label="Zoom out"><ZoomOut size={13} /></button>
                  <button type="button" className="ghost-btn" onClick={() => { setZoom(0.54); setPan({ x: 0, y: 0 }); setFollowId(null); }} aria-label="Reset camera"><RotateCcw size={13} /></button>
                </div>
                <button type="button" className="gold-btn" style={{ padding: '8px 16px' }} onClick={handleMischiefManaged}>
                  Mischief Managed
                </button>
              </div>

              <div
                ref={viewportRef}
                className={nightWatch ? '' : 'parchment-surface'}
                style={{
                  position: 'relative',
                  height: 620,
                  borderRadius: 4,
                  overflow: 'hidden',
                  cursor: draggingRef.current.active ? 'grabbing' : 'grab',
                  backgroundColor: nightWatch ? '#0d101d' : undefined,
                  border: nightWatch ? '1px solid var(--gold-line)' : undefined,
                }}
                onPointerDown={(e) => {
                  setFollowId(null);
                  draggingRef.current = { active: true, lx: e.clientX, ly: e.clientY };
                }}
                onPointerMove={(e) => {
                  if (!draggingRef.current.active) return;
                  const dx = e.clientX - draggingRef.current.lx;
                  const dy = e.clientY - draggingRef.current.ly;
                  draggingRef.current.lx = e.clientX;
                  draggingRef.current.ly = e.clientY;
                  setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
                }}
                onPointerUp={() => { draggingRef.current.active = false; }}
                onPointerLeave={() => { draggingRef.current.active = false; }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: MAP_WIDTH,
                    height: MAP_HEIGHT,
                    transformOrigin: '0 0',
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  }}
                >
                  <svg width={MAP_WIDTH} height={MAP_HEIGHT} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} style={{ display: 'block' }}>
                    <defs>
                      <pattern id="mapInkGrid" width="80" height="80" patternUnits="userSpaceOnUse">
                        <path d="M 80 0 L 0 0 0 80" fill="none" stroke={nightWatch ? 'rgba(201,162,75,0.08)' : 'rgba(68,42,18,0.1)'} strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#mapInkGrid)" />

                    {/* Rotating Grand Staircase Compass Accent */}
                    <g transform="translate(1190, 750)" opacity="0.28">
                      <circle r="112" fill="none" stroke={nightWatch ? '#c9a24b' : '#4a2e16'} strokeWidth="2" strokeDasharray="6 6" />
                      <circle r="86" fill="none" stroke={nightWatch ? '#c9a24b' : '#4a2e16'} strokeWidth="1.5" />
                    </g>

                    {/* Ornate Compass Rose */}
                    <g transform="translate(2120, 1320)" opacity="0.68">
                      <circle r="92" fill="none" stroke={nightWatch ? '#c9a24b' : '#4a2e16'} strokeWidth="2.5" />
                      <circle r="76" fill="none" stroke={nightWatch ? '#c9a24b' : '#4a2e16'} strokeWidth="1" />
                      <path d="M0 -88 L17 0 L0 88 L-17 0 Z M-88 0 L0 -17 L88 0 L0 17 Z" fill={nightWatch ? '#c9a24b' : '#4a2e16'} opacity="0.38" />
                      <text y="-100" textAnchor="middle" fill={nightWatch ? '#ead28f' : '#2e1b0b'} fontSize="24" fontFamily="Cinzel, serif" fontWeight="700">N</text>
                    </g>

                    {/* Corridors */}
                    {MAP_CORRIDORS.map(([x1, y1, x2, y2], idx) => (
                      <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={nightWatch ? '#8a6f39' : '#4c321a'} strokeWidth="28" strokeLinecap="round" opacity="0.45" />
                    ))}

                    {/* Secret Passages */}
                    {showPassages && SECRET_PASSAGES.map((sp) => (
                      <polyline key={sp.id} points={sp.points.map((p) => p.join(',')).join(' ')} fill="none" stroke={nightWatch ? '#f87171' : '#7e1e26'} strokeWidth="4.5" strokeDasharray="11 9" opacity="0.82" />
                    ))}

                    {/* Architectural double-walled rooms */}
                    {MAP_ROOMS.map((r) => {
                      const fill = nightWatch
                        ? r.kind === 'grounds' ? 'rgba(24,30,48,0.62)' : 'rgba(20,24,42,0.88)'
                        : r.kind === 'grounds' ? 'rgba(116,96,62,0.16)' : r.kind === 'secret' ? 'rgba(126,30,38,0.12)' : 'rgba(249,239,214,0.44)';
                      const stroke = nightWatch ? '#b89448' : '#3d2410';
                      return (
                        <g key={r.id}>
                          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.kind === 'tower' ? 28 : 6} fill={fill} stroke={stroke} strokeWidth="4" />
                          <rect x={r.x + 8} y={r.y + 8} width={r.w - 16} height={r.h - 16} rx={r.kind === 'tower' ? 22 : 3} fill="none" stroke={stroke} strokeWidth="1" opacity="0.45" />
                          <text x={r.x + r.w / 2} y={r.y + r.h - 28} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="700" fontSize="15.5" fill={nightWatch ? '#f4e0a0' : '#261508'}>
                            {r.name}
                          </text>
                          <text x={r.x + r.w / 2} y={r.y + r.h - 12} textAnchor="middle" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="13" fill={nightWatch ? '#b6b0c4' : '#573a1d'}>
                            {r.floor}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <canvas ref={canvasRef} width={MAP_WIDTH} height={MAP_HEIGHT} style={{ position: 'absolute', inset: 0, width: MAP_WIDTH, height: MAP_HEIGHT, pointerEvents: 'none' }} />
                </div>
              </div>
            </div>

            {/* Sidebar Tracker */}
            <aside className="velvet-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 672 }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 11, top: 12, color: 'var(--gold-bright)' }} />
                <input
                  type="search"
                  placeholder="Find witch, wizard, cat…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 34px',
                    borderRadius: 3,
                    border: '1px solid var(--gold-line)',
                    background: 'rgba(11,13,23,0.75)',
                    color: 'var(--text-main)',
                    fontSize: '0.88rem',
                  }}
                />
              </div>

              {selectedChar && (
                <div style={{ padding: 14, borderRadius: 4, border: '1px solid var(--gold-line)', background: 'rgba(11,13,23,0.66)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '0.9rem', color: 'var(--gold-bright)' }}>
                      {selectedChar.name}
                    </strong>
                    {selectedChar.isSecret && <span className="pill">Secret</span>}
                  </div>
                  <p style={{ marginTop: 4, fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                    {liveStatus[selectedChar.id] ?? 'Castle Corridors'}
                  </p>
                  <p style={{ marginTop: 4, fontSize: '0.84rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                    {selectedChar.activities[0]}
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={`ghost-btn ${followId === selectedChar.id ? 'active' : ''}`}
                      style={{ padding: '5px 10px', fontSize: '0.68rem' }}
                      onClick={() => setFollowId(followId === selectedChar.id ? null : selectedChar.id)}
                    >
                      {followId === selectedChar.id ? 'Unfollow' : 'Follow'}
                    </button>
                    {selectedChar.encyclopediaId && (
                      <button
                        type="button"
                        className="ghost-btn"
                        style={{ padding: '5px 10px', fontSize: '0.68rem' }}
                        onClick={() => onNavigate(`/encyclopedia?entry=${selectedChar.encyclopediaId}`)}
                      >
                        Index →
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, paddingRight: 4 }}>
                {filteredChars.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      setFollowId(c.id);
                      if (c.isSecret) discoverSecret('pettigrew-map', 'Spotted Peter Pettigrew on the Map!', 30);
                      soundEngine.playHover();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 3,
                      border: `1px solid ${selectedId === c.id ? 'var(--gold-bright)' : 'rgba(201,162,75,0.16)'}`,
                      background: selectedId === c.id ? 'rgba(201,162,75,0.14)' : 'rgba(255,255,255,0.02)',
                      color: 'inherit',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span>
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 96 }}>
                      {liveStatus[c.id] ?? '…'}
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        )}
      </div>
      <style>{`@media (max-width: 980px) { .map-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
