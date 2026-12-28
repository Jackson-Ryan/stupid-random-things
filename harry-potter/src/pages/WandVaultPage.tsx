import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles, Wand2, ZoomIn, ZoomOut } from 'lucide-react';
import { WANDS } from '../data/wands';
import { WandCanvas3D, WandCanvasHandle } from '../components/WandCanvas3D';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

const FILTERS = ['All', 'Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff', 'Dark Arts', 'Order'] as const;

export const WandVaultPage: React.FC = () => {
  const { discoverSecret } = useWizard();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const canvasRef = useRef<WandCanvasHandle | null>(null);
  const wheelLockRef = useRef(0);

  const list = useMemo(() => {
    if (filter === 'All') return WANDS;
    if (filter === 'Dark Arts' || filter === 'Order') return WANDS.filter((w) => w.alignment === filter);
    return WANDS.filter((w) => w.house === filter);
  }, [filter]);

  // Honor ?wand=<id> query param
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('wand');
    if (id) {
      const idx = WANDS.findIndex((w) => w.id === id);
      if (idx >= 0) {
        setFilter('All');
        setActiveIdx(idx);
      }
    }
  }, []);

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

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleWheel = (e: React.WheelEvent) => {
    const now = performance.now();
    if (now - wheelLockRef.current < 340) return;
    if (Math.abs(e.deltaY) < 12 && Math.abs(e.deltaX) < 12) return;
    wheelLockRef.current = now;
    const dir = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) > 0 ? 1 : -1;
    go(dir);
  };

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
    const foundId = map[trait] ?? 'harry-potter';
    setFilter('All');
    const idx = WANDS.findIndex((w) => w.id === foundId);
    if (idx >= 0) setActiveIdx(idx);
    setQuizAnswer(`The wand chooses the wizard… ${WANDS[idx]?.name} (${WANDS[idx]?.owner}) calls to you!`);
    soundEngine.playFanfare();
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="section-header" style={{ paddingBottom: 12, display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h1 className="display-title">Ollivanders 3D Wand Vault</h1>
            <p>Scroll your mouse wheel over the velvet stage to cycle through 24 custom-sculpted 3D wands. Drag to inspect 360°.</p>
          </div>
          <button type="button" className="gold-btn" onClick={() => { setQuizAnswer(null); setQuizOpen(true); }}>
            <Sparkles size={15} /> Let the Wand Choose You
          </button>
        </div>

        {/* Filter pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`ghost-btn ${filter === f ? 'active' : ''}`}
              onClick={() => {
                setFilter(f);
                setActiveIdx(0);
                soundEngine.playClick();
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Main 3D Stage + Dossier */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(300px, 0.9fr)', gap: 20, alignItems: 'stretch' }} className="wand-grid">
          <div
            onWheel={handleWheel}
            style={{
              position: 'relative',
              minHeight: 460,
              borderRadius: 20,
              border: '1px solid var(--border-gold)',
              background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${wand.signatureSpellColor} 18%, #1a1222), #09060d 72%)`,
              overflow: 'hidden',
            }}
          >
            <WandCanvas3D ref={canvasRef} wand={wand} autoRotate={autoRotate} />

            {/* Corner counter */}
            <div style={{ position: 'absolute', top: 14, left: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="pill">{safeIdx + 1} / {list.length}</span>
              <span className="pill" style={{ borderColor: wand.signatureSpellColor, color: wand.signatureSpellColor }}>
                {wand.house}
              </span>
            </div>

            {/* Stage Controls */}
            <div style={{ position: 'absolute', bottom: 14, left: 14, right: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="ghost-btn" onClick={() => go(-1)} aria-label="Previous wand">
                  <ChevronLeft size={15} /> Prev
                </button>
                <button type="button" className="ghost-btn" onClick={() => go(1)} aria-label="Next wand">
                  Next <ChevronRight size={15} />
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="ghost-btn" onClick={() => setAutoRotate((r) => !r)} title="Toggle turntable">
                  {autoRotate ? <Pause size={13} /> : <Play size={13} />}
                </button>
                <button type="button" className="ghost-btn" onClick={() => canvasRef.current?.zoomBy(-1.2)} aria-label="Zoom in">
                  <ZoomIn size={13} />
                </button>
                <button type="button" className="ghost-btn" onClick={() => canvasRef.current?.zoomBy(1.2)} aria-label="Zoom out">
                  <ZoomOut size={13} />
                </button>
                <button type="button" className="ghost-btn" onClick={() => canvasRef.current?.resetView()} aria-label="Reset camera">
                  <RotateCcw size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Dossier Card */}
          <aside className="ornate-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <span className="pill" style={{ marginBottom: 8 }}>{wand.alignment}</span>
              <h2 style={{ fontSize: '1.6rem', color: 'var(--accent-bright)' }}>{wand.name}</h2>
              <p style={{ margin: '4px 0 0', fontFamily: 'var(--font-fell)', fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '1.08rem' }}>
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
                <div key={k} style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', color: 'var(--accent)', textTransform: 'uppercase' }}>{k}</div>
                  <div style={{ fontSize: '0.94rem' }}>{v}</div>
                </div>
              ))}
            </div>

            <p style={{ margin: 0, fontSize: '0.96rem', lineHeight: 1.55 }}>{wand.history}</p>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <strong>Wood Lore:</strong> {wand.woodLore}
            </p>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <strong>Core Lore:</strong> {wand.coreLore}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {wand.notableSpells.map((sp) => (
                <span key={sp} className="pill" style={{ fontSize: '10.5px' }}>{sp}</span>
              ))}
            </div>

            <button
              type="button"
              className="gold-btn"
              style={{ marginTop: 'auto', padding: '12px 20px' }}
              onClick={castTestSpell}
            >
              <Wand2 size={15} /> Cast Test Spell
            </button>
          </aside>
        </div>

        {/* Bottom 24-Wand Scroller Filmstrip */}
        <div style={{ marginTop: 18, display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 10 }}>
          {list.map((w, i) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setActiveIdx(i);
                soundEngine.playWandSwish(w.core);
              }}
              style={{
                flexShrink: 0,
                minWidth: 162,
                padding: '10px 14px',
                borderRadius: 12,
                border: `1px solid ${i === safeIdx ? w.signatureSpellColor : 'rgba(255,255,255,0.1)'}`,
                background: i === safeIdx ? `color-mix(in srgb, ${w.signatureSpellColor} 18%, #15101d)` : 'rgba(18,14,24,0.7)',
                color: 'inherit',
                textAlign: 'left',
              }}
            >
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.78rem', fontWeight: 700, color: i === safeIdx ? '#fff' : 'var(--accent-bright)' }}>
                {w.owner.split(' (')[0]}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {w.wood} · {w.length}
              </div>
            </button>
          ))}
        </div>

        {/* Quick Wand Chooser Modal */}
        {quizOpen && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(0,0,0,0.74)', display: 'grid', placeItems: 'center', padding: 20 }}
            onClick={() => setQuizOpen(false)}
          >
            <div className="ornate-card" style={{ maxWidth: 480, width: '100%', padding: 28 }} onClick={(e) => e.stopPropagation()}>
              <h2 style={{ color: 'var(--accent-bright)', marginBottom: 8 }}>The Wand Chooses the Wizard</h2>
              <p style={{ margin: '0 0 16px', color: 'var(--text-muted)' }}>Mr. Ollivander studies your spirit. Which quality burns brightest within you?</p>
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
                <p style={{ marginTop: 16, padding: 12, borderRadius: 10, background: 'rgba(212,175,55,0.14)', border: '1px solid var(--accent)', color: 'var(--accent-bright)', fontStyle: 'italic' }}>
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
      <style>{`@media (max-width: 960px) { .wand-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
