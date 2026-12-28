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
  const [showPassages, setShowPassages] = useState(true);
  const [nightWatch, setNightWatch] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [search, setSearch] = useState('');
  const [followId, setFollowId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>('harry');
  const [zoom, setZoom] = useState(0.58);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [liveStatus, setLiveStatus] = useState<Record<string, string>>({});

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef<{ active: boolean; lx: number; ly: number }>({ active: false, lx: 0, ly: 0 });
  const speedRef = useRef(speed);
  const followRef = useRef(followId);
  const nightRef = useRef(nightWatch);
  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  speedRef.current = speed;
  followRef.current = followId;
  nightRef.current = nightWatch;
  zoomRef.current = zoom;
  panRef.current = pan;

  // Read ?follow= query param on mount
  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get('follow');
    if (f && MAP_CHARACTERS.some((c) => c.id === f)) {
      setFollowId(f);
      setSelectedId(f);
    }
  }, []);

  // Animate 22+ characters & footprints on Canvas2D overlay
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

      // Update positions & footprints
      states.forEach((st) => {
        const a = st.ch.route[st.segIdx];
        const b = st.ch.route[(st.segIdx + 1) % st.ch.route.length];
        const segLen = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
        const moveDist = st.ch.speed * dt;
        st.segT += moveDist / segLen;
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
          if (st.prints.length > 10) st.prints.shift();
        }

        // Draw footsteps
        st.prints.forEach((p) => {
          const age = (now - p.born) / 1000;
          const alpha = Math.max(0, 1 - age / 9);
          if (alpha <= 0) return;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = alpha * (nightRef.current ? 0.9 : 0.72);
          ctx.fillStyle = nightRef.current ? '#ffe391' : '#3a2614';
          if (p.kind === 'paw') {
            ctx.beginPath();
            ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
            ctx.arc(4, -3, 1.5, 0, Math.PI * 2);
            ctx.arc(4.5, 0, 1.5, 0, Math.PI * 2);
            ctx.arc(4, 3, 1.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'float') {
            ctx.strokeStyle = nightRef.current ? '#d8b4fe' : st.ch.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI * 2);
            ctx.stroke();
          } else if (p.kind === 'talon') {
            ctx.fillStyle = '#ea580c';
            ctx.beginPath();
            ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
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

        // Current character marker & parchment banner ribbon
        if (nightRef.current) {
          const halo = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, 92);
          halo.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
          halo.addColorStop(1, 'transparent');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 92, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = st.ch.color;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.ch.id === followRef.current ? 11 : 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff5d4';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Nameplate ribbon
        ctx.save();
        ctx.font = 'bold 17px "IM Fell English", Georgia, serif';
        const label = st.ch.name;
        const tw = ctx.measureText(label).width;
        const rx = st.x - tw / 2 - 12;
        const ry = st.y - 38;
        ctx.fillStyle = nightRef.current ? 'rgba(18, 14, 24, 0.92)' : 'rgba(241, 226, 189, 0.95)';
        ctx.strokeStyle = st.ch.id === followRef.current ? '#d4af37' : '#563c20';
        ctx.lineWidth = st.ch.id === followRef.current ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(rx, ry, tw + 24, 25, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = nightRef.current ? '#ffe9a8' : '#26170b';
        ctx.textAlign = 'center';
        ctx.fillText(label, st.x, ry + 18);
        ctx.restore();
      });

      // Follow camera lock
      if (followRef.current && viewportRef.current) {
        const target = states.find((s) => s.ch.id === followRef.current);
        if (target) {
          const vr = viewportRef.current.getBoundingClientRect();
          const tx = vr.width / 2 - target.x * zoomRef.current;
          const ty = vr.height / 2 - target.y * zoomRef.current;
          setPan((p) => ({ x: p.x + (tx - p.x) * 0.08, y: p.y + (ty - p.y) * 0.08 }));
        }
      }

      // Periodically update sidebar room statuses
      statusTick += 1;
      if (statusTick % 45 === 0) {
        const next: Record<string, string> = {};
        states.forEach((s) => {
          next[s.ch.id] = nearestRoomName(s.x, s.y);
        });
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
    setUnlocked(true);
    discoverSecret('marauders-map-opened', "Opened the Marauder's Map", 20);
  };

  const handleMischiefManaged = () => {
    soundEngine.playParchment();
    setUnlocked(false);
    setFollowId(null);
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="section-header" style={{ paddingBottom: 16 }}>
          <h1 className="display-title">The Marauder&apos;s Map</h1>
          <p>
            Messrs Moony, Wormtail, Padfoot, and Prongs proudly present live footsteps, secret passages, and roaming witches &amp; wizards across Hogwarts.
          </p>
        </div>

        {!unlocked ? (
          <div
            className="parchment-surface"
            style={{
              minHeight: 520,
              borderRadius: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 40,
              gap: 18,
            }}
          >
            <p style={{ fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '1.15rem', margin: 0, maxWidth: 460 }}>
              “Messrs Moony, Wormtail, Padfoot, and Prongs — Purveyors of Aids to Magical Mischief-Makers — are proud to present…”
            </p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#3b2511' }}>
              THE MARAUDER&apos;S MAP
            </h2>
            <p style={{ margin: 0, maxWidth: 460, color: '#5c3f21' }}>
              This parchment looks entirely blank until you speak the enchantment aloud…
            </p>
            <button type="button" className="gold-btn" style={{ marginTop: 8, padding: '14px 28px' }} onClick={handleUnlock}>
              <Footprints size={16} /> I Solemnly Swear That I Am Up To No Good
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 290px', gap: 18, alignItems: 'start' }} className="map-grid">
            {/* Map Viewport */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
                  <button type="button" className="ghost-btn" onClick={() => setZoom((z) => Math.min(1.3, z + 0.14))} aria-label="Zoom in">
                    <ZoomIn size={13} />
                  </button>
                  <button type="button" className="ghost-btn" onClick={() => setZoom((z) => Math.max(0.32, z - 0.14))} aria-label="Zoom out">
                    <ZoomOut size={13} />
                  </button>
                  <button type="button" className="ghost-btn" onClick={() => { setZoom(0.54); setPan({ x: 0, y: 0 }); setFollowId(null); }} aria-label="Reset camera">
                    <RotateCcw size={13} />
                  </button>
                </div>
                <button type="button" className="gold-btn" style={{ padding: '7px 14px', fontSize: '0.72rem' }} onClick={handleMischiefManaged}>
                  Mischief Managed
                </button>
              </div>

              <div
                ref={viewportRef}
                className="parchment-surface"
                style={{
                  position: 'relative',
                  height: 600,
                  borderRadius: 16,
                  overflow: 'hidden',
                  cursor: draggingRef.current.active ? 'grabbing' : 'grab',
                  background: nightWatch ? '#0d0b14' : undefined,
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
                onWheel={(e) => {
                  e.preventDefault();
                  setZoom((z) => Math.max(0.32, Math.min(1.3, z + (e.deltaY < 0 ? 0.08 : -0.08))));
                }}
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
                  {/* Vector Architectural Floorplan SVG */}
                  <svg width={MAP_WIDTH} height={MAP_HEIGHT} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} style={{ display: 'block' }}>
                    <defs>
                      <pattern id="parchGrid" width="80" height="80" patternUnits="userSpaceOnUse">
                        <path d="M 80 0 L 0 0 0 80" fill="none" stroke={nightWatch ? 'rgba(212,175,55,0.06)' : 'rgba(66,44,20,0.08)'} strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#parchGrid)" />

                    {/* Decorative Compass Rose */}
                    <g transform="translate(2150, 1340)" opacity="0.55">
                      <circle r="90" fill="none" stroke={nightWatch ? '#d4af37' : '#5e4220'} strokeWidth="2.5" />
                      <path d="M0 -85 L16 0 L0 85 L-16 0 Z M-85 0 L0 -16 L85 0 L0 16 Z" fill={nightWatch ? '#d4af37' : '#5e4220'} opacity="0.35" />
                      <text y="-98" textAnchor="middle" fill={nightWatch ? '#f4d875' : '#3d2814'} fontSize="22" fontFamily="Cinzel, serif">N</text>
                    </g>

                    {/* Corridors */}
                    {MAP_CORRIDORS.map(([x1, y1, x2, y2], idx) => (
                      <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={nightWatch ? '#6e572c' : '#5c3f21'} strokeWidth="26" strokeLinecap="round" opacity="0.5" />
                    ))}

                    {/* Secret Passages */}
                    {showPassages && SECRET_PASSAGES.map((sp) => (
                      <polyline
                        key={sp.id}
                        points={sp.points.map((p) => p.join(',')).join(' ')}
                        fill="none"
                        stroke="#9b1b30"
                        strokeWidth="4.5"
                        strokeDasharray="10 10"
                        opacity="0.72"
                      />
                    ))}

                    {/* Rooms */}
                    {MAP_ROOMS.map((r) => {
                      const fill = nightWatch
                        ? r.kind === 'grounds' ? 'rgba(28, 36, 48, 0.55)' : 'rgba(26, 20, 34, 0.85)'
                        : r.kind === 'grounds' ? 'rgba(130, 118, 86, 0.2)' : r.kind === 'secret' ? 'rgba(155, 27, 48, 0.14)' : 'rgba(247, 236, 204, 0.55)';
                      return (
                        <g key={r.id}>
                          <rect
                            x={r.x}
                            y={r.y}
                            width={r.w}
                            height={r.h}
                            rx={r.kind === 'tower' ? 28 : 10}
                            fill={fill}
                            stroke={nightWatch ? '#9f7d3a' : '#4a3118'}
                            strokeWidth="3.5"
                          />
                          <text
                            x={r.x + r.w / 2}
                            y={r.y + 34}
                            textAnchor="middle"
                            fontFamily="Cinzel, serif"
                            fontWeight="700"
                            fontSize="18"
                            fill={nightWatch ? '#f4d875' : '#311e0e'}
                          >
                            {r.name}
                          </text>
                          <text
                            x={r.x + r.w / 2}
                            y={r.y + 56}
                            textAnchor="middle"
                            fontFamily="IM Fell English, serif"
                            fontStyle="italic"
                            fontSize="14"
                            fill={nightWatch ? '#9b8e78' : '#654626'}
                          >
                            {r.floor}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* 60fps Animated Footsteps & Characters Canvas */}
                  <canvas
                    ref={canvasRef}
                    width={MAP_WIDTH}
                    height={MAP_HEIGHT}
                    style={{ position: 'absolute', inset: 0, width: MAP_WIDTH, height: MAP_HEIGHT, pointerEvents: 'none' }}
                  />
                </div>
              </div>
            </div>

            {/* Sidebar Character Roster */}
            <aside className="ornate-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 650 }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
                <input
                  type="search"
                  placeholder="Find witch, wizard, cat…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px 8px 32px',
                    borderRadius: 10,
                    border: '1px solid var(--border-subtle)',
                    background: 'rgba(0,0,0,0.35)',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                  }}
                />
              </div>

              {selectedChar && (
                <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--border-gold)', background: 'rgba(0,0,0,0.28)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '0.9rem', color: 'var(--accent-bright)' }}>
                      {selectedChar.name}
                    </strong>
                    {selectedChar.isSecret && <span className="pill">Secret!</span>}
                  </div>
                  <p style={{ margin: '4px 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {liveStatus[selectedChar.id] ?? 'Castle Corridors'}
                  </p>
                  <p style={{ margin: '4px 0 8px', fontSize: '0.84rem', fontStyle: 'italic' }}>
                    {selectedChar.activities[0]}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={`ghost-btn ${followId === selectedChar.id ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '0.7rem' }}
                      onClick={() => setFollowId(followId === selectedChar.id ? null : selectedChar.id)}
                    >
                      {followId === selectedChar.id ? 'Unfollow' : 'Follow Camera'}
                    </button>
                    {selectedChar.encyclopediaId && (
                      <button
                        type="button"
                        className="ghost-btn"
                        style={{ padding: '4px 10px', fontSize: '0.7rem' }}
                        onClick={() => onNavigate(`/encyclopedia?entry=${selectedChar.encyclopediaId}`)}
                      >
                        Codex →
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
                      padding: '7px 10px',
                      borderRadius: 10,
                      border: `1px solid ${selectedId === c.id ? 'var(--accent)' : 'rgba(255,255,255,0.06)'}`,
                      background: selectedId === c.id ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : 'rgba(255,255,255,0.02)',
                      color: 'inherit',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.88rem' }}>{c.name}</span>
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 92 }}>
                      {liveStatus[c.id] ?? '…'}
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        )}
      </div>
      <style>{`@media (max-width: 960px) { .map-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
