import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Map, Search, Sparkles, Wand2, X } from 'lucide-react';
import { CODEX_CATEGORIES, CODEX_ENTRIES, CodexCategory, CodexEntry } from '../data/encyclopedia';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL;

function getCodexImage(entry: CodexEntry): string {
  if (entry.category === 'characters') {
    const id = entry.id;
    if (id === 'char-harry' || id === 'char-james') return `${BASE}images/codex/portrait-harry.webp`;
    if (id === 'char-hermione' || id === 'char-lily' || id === 'char-ginny' || id === 'char-molly') return `${BASE}images/codex/portrait-hermione.webp`;
    if (id === 'char-ron' || id === 'char-fred' || id === 'char-george' || id === 'char-arthur') return `${BASE}images/codex/portrait-ron.webp`;
    if (id === 'char-dumbledore' || id === 'char-ollivander' || id === 'char-slughorn' || id === 'char-kingsley') return `${BASE}images/codex/portrait-dumbledore.webp`;
    if (id === 'char-mcgonagall' || id === 'char-trelawney') return `${BASE}images/codex/portrait-mcgonagall.webp`;
    if (id === 'char-sirius' || id === 'char-lupin' || id === 'char-regulus' || id === 'char-moody') return `${BASE}images/codex/portrait-sirius.webp`;
    if (id === 'char-bellatrix' || id === 'char-narcissa' || id === 'char-umbridge') return `${BASE}images/codex/portrait-bellatrix.webp`;
    if (id === 'char-hagrid' || id === 'char-neville' || id === 'char-newt') return `${BASE}images/codex/portrait-hagrid.webp`;
    if (id === 'char-snape' || id === 'char-draco' || id === 'char-lucius') return `${BASE}images/codex/portrait-snape.webp`;
    if (id === 'char-voldemort' || id === 'char-grindelwald') return `${BASE}images/codex/portrait-voldemort.webp`;
    if (id === 'char-luna' || id === 'char-fleur' || id === 'char-tonks') return `${BASE}images/codex/portrait-luna.webp`;
    return `${BASE}images/codex/portrait-heroes.webp`;
  }
  if (entry.category === 'spells') {
    return ['spell-patronum', 'spell-lumos', 'spell-leviosa', 'spell-protego', 'spell-reparo', 'spell-vulnera', 'spell-episkey', 'spell-aguamenti', 'spell-riddikulus'].includes(entry.id)
      ? `${BASE}images/codex/spell-patronus.webp`
      : `${BASE}images/codex/spell-duel.webp`;
  }
  if (entry.category === 'creatures') {
    if (entry.id.includes('phoenix') || entry.id.includes('fwooper')) return `${BASE}images/codex/beast-phoenix.webp`;
    if (entry.id.includes('hungarian') || entry.id.includes('basilisk') || entry.id.includes('zouwu') || entry.id.includes('blast')) return `${BASE}images/codex/beast-dragon.webp`;
    return `${BASE}images/codex/beast-forest.webp`;
  }
  if (entry.category === 'potions') {
    return ['pot-felix', 'pot-elixir-life', 'pot-veritaserum', 'pot-baruffio', 'pot-aging', 'pot-confusing'].includes(entry.id)
      ? `${BASE}images/codex/potion-felix.webp`
      : `${BASE}images/codex/potion-cauldron.webp`;
  }
  if (entry.category === 'locations') {
    if (['loc-diagon', 'loc-hogsmeade', 'loc-ollivanders', 'loc-wheezes', 'loc-platform', 'loc-gringotts'].includes(entry.id)) return `${BASE}images/codex/loc-diagon.webp`;
    if (['loc-azkaban', 'loc-knockturn', 'loc-chamber', 'loc-shack', 'loc-grimmauld'].includes(entry.id)) return `${BASE}images/codex/loc-dark.webp`;
    return `${BASE}images/codex/loc-castle.webp`;
  }
  // artifacts
  if (['art-elder', 'art-stone', 'art-cloak', 'art-pensieve', 'art-mirror', 'art-deluminator'].includes(entry.id)) {
    return `${BASE}images/codex/art-hallows.webp`;
  }
  return `${BASE}images/codex/art-horcruxes.webp`;
}

export const EncyclopediaPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const [cat, setCat] = useState<'all' | CodexCategory>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CodexEntry | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('entry');
    if (id) {
      const hit = CODEX_ENTRIES.find((e) => e.id === id);
      if (hit) setSelected(hit);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODEX_ENTRIES.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
      );
    });
  }, [cat, query]);

  const portraitMode = cat === 'characters';

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 28, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/wing-codex.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content">
          <span className="eyebrow">◆ The Restricted Section &amp; Archive ◆</span>
          <h1>The Wizarding Index</h1>
          <p>Explore {CODEX_ENTRIES.length} illustrated lore entries across characters, castable spells with wand glyphs, beasts, potions, Hogwarts landmarks, Deathly Hallows &amp; Horcruxes.</p>
        </div>
      </section>

      <div className="container">
        {/* Search & Category Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
          <div style={{ position: 'relative', maxWidth: 520 }}>
            <Search size={16} style={{ position: 'absolute', left: 15, top: 14, color: 'var(--gold-bright)' }} />
            <input
              ref={inputRef}
              type="search"
              placeholder="Search Harry, Expecto Patronum, Phoenix, Felix Felicis… (/)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 42px',
                borderRadius: 3,
                border: '1px solid var(--gold-line)',
                background: 'rgba(13, 16, 29, 0.9)',
                color: 'var(--text-main)',
                fontSize: '0.95rem',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CODEX_CATEGORIES.map((c) => {
              const count = c.id === 'all' ? CODEX_ENTRIES.length : CODEX_ENTRIES.filter((e) => e.category === c.id).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`ghost-btn ${cat === c.id ? 'active' : ''}`}
                  onClick={() => { setCat(c.id); soundEngine.playClick(); }}
                >
                  {c.label} <span style={{ opacity: 0.72, fontSize: '0.68rem' }}>({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Illustrated Editorial Gallery Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: portraitMode
              ? 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))'
              : 'repeat(auto-fill, minmax(min(100%, 285px), 1fr))',
            gap: 20,
          }}
        >
          {filtered.map((item) => {
            const imgSrc = getCodexImage(item);
            const isChar = item.category === 'characters';
            return (
              <button
                key={item.id}
                type="button"
                className="editorial-card"
                style={{
                  aspectRatio: portraitMode ? '3 / 4' : '16 / 10',
                  borderRadius: 4,
                }}
                onClick={() => { setSelected(item); soundEngine.playClick(); }}
              >
                <img
                  src={imgSrc}
                  alt={item.name}
                  style={{ objectPosition: isChar ? 'center 20%' : 'center' }}
                />
                <div className="editorial-scrim" style={{ background: 'linear-gradient(180deg, rgba(11,13,23,0.12) 10%, rgba(11,13,23,0.72) 58%, rgba(11,13,23,0.96) 100%)' }} />
                <div className="editorial-card-body" style={{ padding: portraitMode ? '18px 16px' : '18px 20px', gap: 5 }}>
                  <span className="eyebrow" style={{ fontSize: '10px', color: 'var(--gold-bright)' }}>
                    {item.badge ?? item.category}
                  </span>
                  <h3 style={{ fontSize: portraitMode ? '1.08rem' : '1.14rem' }}>{item.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#d5d0c4', WebkitLineClamp: portraitMode ? 2 : 2 }}>
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="velvet-panel" style={{ padding: 40, textAlign: 'center', marginTop: 20 }}>
            <p style={{ color: 'var(--text-muted)' }}>No archived records match “{query}”.</p>
          </div>
        )}

        {/* Two-Column Illustrated Detail Modal */}
        {selected && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(5,7,14,0.82)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', padding: 20 }}
            onClick={() => setSelected(null)}
          >
            <div
              className="velvet-panel codex-modal"
              style={{
                maxWidth: 820,
                width: '100%',
                display: 'grid',
                gridTemplateColumns: selected.category === 'characters' ? '290px minmax(0, 1fr)' : '1fr',
                overflow: 'hidden',
                maxHeight: '88vh',
                position: 'relative',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="audio-icon-btn"
                style={{ position: 'absolute', top: 14, right: 14, zIndex: 4 }}
                onClick={() => setSelected(null)}
                aria-label="Close entry"
              >
                <X size={16} />
              </button>

              <div style={{ position: 'relative', minHeight: selected.category === 'characters' ? 360 : 240, maxHeight: selected.category === 'characters' ? '88vh' : 260, overflow: 'hidden' }}>
                <img
                  src={getCodexImage(selected)}
                  alt={selected.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: selected.category === 'characters' ? 'center 18%' : 'center', display: 'block' }}
                />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(13,16,29,0.92) 100%)' }} />
              </div>

              <div style={{ padding: 28, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <span className="eyebrow">{selected.badge ?? selected.category}</span>
                <h2 style={{ fontSize: '1.85rem', color: '#f8f2e4' }}>{selected.name}</h2>
                <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.14rem', color: 'var(--gold-bright)' }}>
                  {selected.subtitle}
                </p>

                {selected.motionPath && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 14, borderRadius: 4, background: 'rgba(11,13,23,0.75)', border: '1px solid var(--gold-line)' }}>
                    <svg width="88" height="88" viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
                      <path d={selected.motionPath} fill="none" stroke={selected.color ?? '#f3d98c'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(234,210,143,0.18)" strokeDasharray="4 6" />
                    </svg>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span style={{ fontSize: '0.88rem', color: 'var(--text-soft)' }}>Trace this wand movement with poise.</span>
                      <button type="button" className="gold-btn" style={{ alignSelf: 'flex-start', padding: '8px 14px' }} onClick={() => soundEngine.playSpell(selected.sfxKey ?? 'lumos')}>
                        <Sparkles size={13} /> Cast {selected.name}
                      </button>
                    </div>
                  </div>
                )}

                <p style={{ fontSize: '0.96rem', color: 'var(--text-soft)', lineHeight: 1.65 }}>{selected.description}</p>

                {selected.quote && (
                  <blockquote style={{ margin: 0, padding: '10px 14px', borderLeft: '2px solid var(--gold-bright)', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.12rem', color: '#eee2c4', background: 'rgba(201,162,75,0.06)' }}>
                    “{selected.quote}”
                  </blockquote>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {Object.entries(selected.details).map(([k, v]) => (
                    <div key={k} style={{ padding: '9px 11px', borderRadius: 3, background: 'rgba(11,13,23,0.7)', border: '1px solid rgba(201,162,75,0.2)' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--gold-bright)', textTransform: 'uppercase' }}>{k}</div>
                      <div style={{ fontSize: '0.88rem', color: '#eee9de', marginTop: 2 }}>{v}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                  {selected.wandId && (
                    <button type="button" className="gold-btn" onClick={() => onNavigate(`/wands?wand=${selected.wandId}`)}>
                      <Wand2 size={14} /> Inspect 3D Wand
                    </button>
                  )}
                  {selected.mapCharacterId && (
                    <button type="button" className="ghost-btn" onClick={() => onNavigate(`/marauders-map?follow=${selected.mapCharacterId}`)}>
                      <Map size={14} /> Track on Map
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`@media (max-width: 720px) { .codex-modal { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
