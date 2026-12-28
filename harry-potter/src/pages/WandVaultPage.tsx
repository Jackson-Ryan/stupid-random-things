import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Pause, Play, RotateCcw, Sparkles, Wand2, ZoomIn, ZoomOut } from 'lucide-react';
import { WANDS } from '../data/wands';
import { WandCanvas3D, WandCanvasHandle } from '../components/WandCanvas3D';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

const BASE = import.meta.env.BASE_URL;
const FILTERS = ['All', 'Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff', 'Dark Arts', 'Order'] as const;

export const WandVaultPage: React.FC = () => {
  const { discoverSecret } = useWizard();
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const thumbMode = params?.get('thumbMode') === '1';

  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [activeIdx, setActiveIdx] = useState(() => {
    const id = params?.get('wand');
    if (id) {
      const idx = WANDS.findIndex((w) => w.id === id);
      if (idx >= 0) return idx;
    }
    return 0;
  });
  const [autoRotate, setAutoRotate] = useState(!thumbMode);
  const [xray, setXray] = useState(params?.get('xray') === '1');
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const canvasRef = useRef<WandCanvasHandle | null>(null);

  const list = useMemo(() => {
    if (filter === 'All') return WANDS;
    if (filter === 'Dark Arts' || filter === 'Order') return WANDS.filter((w) => w.alignment === filter);
    return WANDS.filter((w) => w.house === filter);
  }, [filter]);

  const safeIdx = Math.min(activeIdx, Math.max(0, list.length - 1));
  const wand = list[safeIdx];

  const go = (delta: number) => {
    const next = (safeIdx + delta + list.length) % list.length;
    setActiveIdx(next);
    soundEngine.playWandSwish(list[next].core);
    if (list[next].id === 'rubeus-hagrid') {
      discoverSecret('hagrid-umbrella', "Found Hagrid's Pink Umbrella Wand!", 25);
    }
  };

  useEffect(() => {
    if (thumbMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (thumbMode) {
    return (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          background: 'radial-gradient(circle at 50% 45%, #1f2238 0%, #0b0d17 75%)',
          overflow: 'hidden',
        }}
      >
        <WandCanvas3D ref={canvasRef} wand={wand} autoRotate={false} xray={xray} thumbMode />
      </div>
    );
  }

  const castTestSpell = () => {
    canvasRef.current?.castSpell();
    soundEngine.playSpell(wand.notableSpells[0]?.toLowerCase().includes('patronum') ? 'patronum' : wand.alignment === 'Dark Arts' ? 'avada' : 'expelliarmus');
  };

  const matchWandQuiz = (trait: string) => {
    const map: Record<string, string> = {
      courage: 'harry-potter',
      wisdom: 'elder-wand',
      ambition: 'lucius-malfoy',
      curiosity: 'luna-lovegood',
      kindness: 'newt-scamander',
      mischief: 'rubeus-hagrid',
    };
    setFilter('All');
    const idx = WANDS.findIndex((w) => w.id === (map[trait] ?? 'harry-potter'));
    if (idx >= 0) setActiveIdx(idx);
    setQuizAnswer(`The wand chooses the wizard — ${WANDS[idx]?.name} (${WANDS[idx]?.owner}) calls to you!`);
    soundEngine.playFanfare();
  };

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 28, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/velvet-ollivanders.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content" style={{ maxWidth: 1320, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <span className="eyebrow">◆ Ollivanders · Est. 382 B.C. ◆</span>
            <h1 style={{ marginTop: 8 }}>The 3D Wand Vault</h1>
            <p style={{ marginTop: 8 }}>
              Inspect 24 sculpted museum-grade wands illuminated by studio HDRI reflections on dark velvet. Toggle Core X-Ray to reveal Phoenix Feather, Dragon Heartstring, and Unicorn Hair filaments inside.
            </p>
          </div>
          <button type="button" className="gold-btn" onClick={() => { setQuizAnswer(null); setQuizOpen(true); }}>
            <Sparkles size={14} /> Let the Wand Choose You
          </button>
        </div>
      </section>

      <div className="container">
        {/* Filter pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`ghost-btn ${filter === f ? 'active' : ''}`}
              onClick={() => { setFilter(f); setActiveIdx(0); soundEngine.playClick(); }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Studio Stage + Ollivanders Dossier */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.48fr) minmax(320px, 0.92fr)', gap: 22, alignItems: 'stretch' }} className="wand-grid">
          <div
            style={{
              position: 'relative',
              minHeight: 490,
              borderRadius: 6,
              border: '1px solid var(--gold-line)',
              background: `radial-gradient(ellipse at 50% 42%, color-mix(in srgb, ${wand.signatureSpellColor} 16%, #181c33), #0b0d17 74%)`,
              overflow: 'hidden',
              boxShadow: '0 24px 64px rgba(0,0,0,0.56)',
            }}
          >
            <WandCanvas3D ref={canvasRef} wand={wand} autoRotate={autoRotate} xray={xray} />

            {/* Top tags */}
            <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8, alignItems: 'center', pointerEvents: 'none' }}>
              <span className="pill">{safeIdx + 1} / {list.length}</span>
              <span className="pill" style={{ borderColor: wand.signatureSpellColor, color: '#f8f2e4' }}>
                {wand.house}
              </span>
              {xray && (
                <span className="pill" style={{ borderColor: '#f6d87b', color: '#ffdf88' }}>
                  Core X-Ray Active
                </span>
              )}
            </div>

            {/* Bottom controls */}
            <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="ghost-btn" onClick={() => go(-1)} aria-label="Previous wand">
                  <ChevronLeft size={15} /> Prev
                </button>
                <button type="button" className="ghost-btn" onClick={() => go(1)} aria-label="Next wand">
                  Next <ChevronRight size={15} />
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`ghost-btn ${xray ? 'active' : ''}`}
                  onClick={() => { setXray((x) => !x); soundEngine.playSpell(xray ? 'nox' : 'lumos'); }}
                >
                  <Eye size={14} /> Core X-Ray
                </button>
                <button type="button" className="ghost-btn" onClick={() => setAutoRotate((r) => !r)} title="Toggle turntable" aria-label="Toggle turntable">
                  {autoRotate ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button type="button" className="ghost-btn" onClick={() => canvasRef.current?.zoomBy(-1.1)} aria-label="Zoom in">
                  <ZoomIn size={14} />
                </button>
                <button type="button" className="ghost-btn" onClick={() => canvasRef.current?.zoomBy(1.1)} aria-label="Zoom out">
                  <ZoomOut size={14} />
                </button>
                <button type="button" className="ghost-btn" onClick={() => canvasRef.current?.resetView()} aria-label="Reset camera">
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Dossier Card */}
          <aside className="velvet-panel" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <span className="eyebrow">{wand.alignment} · {wand.maker}</span>
              <h2 style={{ fontSize: '1.65rem', color: '#f8f2e4', marginTop: 6 }}>{wand.name}</h2>
              <p style={{ marginTop: 4, fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--gold-bright)', fontSize: '1.14rem' }}>
                {wand.owner}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                ['Wood', wand.wood],
                ['Core', wand.core],
                ['Length', wand.length],
                ['Flexibility', wand.flexibility],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '10px 12px', borderRadius: 4, background: 'rgba(11,13,23,0.72)', border: '1px solid rgba(201,162,75,0.22)' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', color: 'var(--gold-bright)', textTransform: 'uppercase' }}>{k}</div>
                  <div style={{ fontSize: '0.9rem', color: '#eee9de', marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>

            <p style={{ fontSize: '0.94rem', color: 'var(--text-soft)', lineHeight: 1.6 }}>{wand.history}</p>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div><strong style={{ color: '#f3ede0' }}>Wood Lore:</strong> {wand.woodLore}</div>
              <div><strong style={{ color: '#f3ede0' }}>Core Lore:</strong> {wand.coreLore}</div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {wand.notableSpells.map((sp) => (
                <span key={sp} className="pill">{sp}</span>
              ))}
            </div>

            <button type="button" className="gold-btn" style={{ marginTop: 'auto', width: '100%' }} onClick={castTestSpell}>
              <Wand2 size={15} /> Cast Signature Spell
            </button>
          </aside>
        </div>

        {/* Horizontal 3D Thumbnail Selector Strip */}
        <div style={{ marginTop: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="eyebrow">◆ Vault Collection ({list.length} Wands) ◆</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Drag 3D wand to orbit · Arrow keys to browse</span>
          </div>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 12 }}>
            {list.map((w, i) => {
              const active = i === safeIdx;
              const thumbSrc = `${BASE}images/wands/${w.id}.webp`;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => { setActiveIdx(i); soundEngine.playWandSwish(w.core); }}
                  style={{
                    flexShrink: 0,
                    width: 178,
                    padding: 0,
                    borderRadius: 4,
                    overflow: 'hidden',
                    border: `1px solid ${active ? 'var(--gold-bright)' : 'rgba(201,162,75,0.22)'}`,
                    background: active ? 'rgba(201,162,75,0.16)' : '#111526',
                    color: 'inherit',
                    textAlign: 'left',
                    transition: 'border-color 180ms ease, transform 180ms ease',
                  }}
                >
                  <div style={{ aspectRatio: '16 / 10', background: 'radial-gradient(circle, #1e2238 0%, #0c0e18 100%)', position: 'relative', overflow: 'hidden' }}>
                    {!failedThumbs[w.id] ? (
                      <img
                        src={thumbSrc}
                        alt={w.name}
                        onError={() => setFailedThumbs((f) => ({ ...f, [w.id]: true }))}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: w.signatureSpellColor }}>
                        <Wand2 size={22} />
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '9px 11px' }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.76rem', fontWeight: 700, color: active ? 'var(--gold-bright)' : '#f5efe2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {w.owner.split(' (')[0]}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {w.wood} · {w.length}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wand Chooser Modal */}
        {quizOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(5,7,14,0.78)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', padding: 20 }} onClick={() => setQuizOpen(false)}>
            <div className="velvet-panel" style={{ maxWidth: 480, width: '100%', padding: 28 }} onClick={(e) => e.stopPropagation()}>
              <span className="eyebrow">Ollivanders Fitting</span>
              <h2 style={{ color: '#f8f2e4', marginTop: 6, marginBottom: 8 }}>The Wand Chooses the Wizard</h2>
              <p style={{ marginBottom: 16, color: 'var(--text-soft)', fontSize: '0.94rem' }}>Which quality burns brightest within your spirit?</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  ['courage', 'Fierce Courage'],
                  ['wisdom', 'Quiet Mastery'],
                  ['ambition', 'Noble Ambition'],
                  ['curiosity', 'Wonder & Wit'],
                  ['kindness', 'Gentle Empathy'],
                  ['mischief', 'Big Heart & Chaos'],
                ].map(([k, label]) => (
                  <button key={k} type="button" className="ghost-btn" onClick={() => matchWandQuiz(k)}>
                    {label}
                  </button>
                ))}
              </div>
              {quizAnswer && (
                <p style={{ marginTop: 16, padding: 12, borderRadius: 4, background: 'rgba(201,162,75,0.14)', border: '1px solid var(--gold-bright)', color: 'var(--gold-bright)', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.05rem' }}>
                  {quizAnswer}
                </p>
              )}
              <button type="button" className="gold-btn" style={{ marginTop: 18, width: '100%' }} onClick={() => setQuizOpen(false)}>
                Inspect My Wand
              </button>
            </div>
          </div>
        )}
      </div>
      <style>{`@media (max-width: 980px) { .wand-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
