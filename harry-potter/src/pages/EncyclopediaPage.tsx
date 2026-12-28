import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlaskConical, Map, Search, Sparkles, Wand2, X } from 'lucide-react';
import { CODEX_CATEGORIES, CODEX_ENTRIES, CodexCategory, CodexEntry } from '../data/encyclopedia';
import { soundEngine } from '../audio/soundEngine';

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

  return (
    <div className="page-shell">
      <div className="container">
        <div className="section-header" style={{ paddingBottom: 16 }}>
          <h1 className="display-title">The Grand Wizarding Codex</h1>
          <p>
            Search {CODEX_ENTRIES.length} detailed lore entries spanning characters, castable spells with wand-motion glyphs, creatures, bubbling potions, landmarks, Deathly Hallows &amp; Horcruxes. Press <code>/</code> to search.
          </p>
        </div>

        {/* Search & Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 22 }}>
          <div style={{ position: 'relative', maxWidth: 520 }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--accent)' }} />
            <input
              ref={inputRef}
              type="search"
              placeholder="Search Harry, Expecto Patronum, Phoenix, Felix Felicis…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '11px 16px 11px 40px',
                borderRadius: 999,
                border: '1px solid var(--border-gold)',
                background: 'rgba(12, 10, 18, 0.85)',
                color: 'var(--text-main)',
                fontSize: '0.96rem',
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
                  onClick={() => {
                    setCat(c.id);
                    soundEngine.playClick();
                  }}
                >
                  {c.label} <span style={{ opacity: 0.65, fontSize: '0.68rem' }}>({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 275px), 1fr))', gap: 14 }}>
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ornate-card"
              style={{ padding: 18, textAlign: 'left', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 8 }}
              onClick={() => {
                setSelected(item);
                soundEngine.playClick();
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="pill" style={{ borderColor: item.color ?? 'var(--accent)', color: item.color ?? 'var(--accent-bright)', fontSize: '10px' }}>
                  {item.badge ?? item.category}
                </span>
                {item.category === 'potions' && <FlaskConical size={16} style={{ color: item.color ?? 'var(--accent)' }} />}
                {item.category === 'spells' && <Sparkles size={15} style={{ color: item.color ?? 'var(--accent)' }} />}
              </div>
              <h3 style={{ fontSize: '1.08rem' }}>{item.name}</h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--accent)', fontStyle: 'italic' }}>{item.subtitle}</div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {item.description}
              </p>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="ornate-card" style={{ padding: 36, textAlign: 'center', marginTop: 18 }}>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>No parchment entries match “{query}”.</p>
          </div>
        )}

        {/* Detail Modal */}
        {selected && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 85, background: 'rgba(0,0,0,0.76)', display: 'grid', placeItems: 'center', padding: 20 }}
            onClick={() => setSelected(null)}
          >
            <div className="ornate-card" style={{ maxWidth: 560, width: '100%', padding: 28, position: 'relative', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="audio-icon-btn"
                style={{ position: 'absolute', top: 16, right: 16 }}
                onClick={() => setSelected(null)}
                aria-label="Close entry"
              >
                <X size={16} />
              </button>

              <span className="pill" style={{ borderColor: selected.color, color: selected.color, marginBottom: 10 }}>
                {selected.badge ?? selected.category}
              </span>
              <h2 style={{ fontSize: '1.8rem', color: 'var(--accent-bright)' }}>{selected.name}</h2>
              <p style={{ margin: '4px 0 14px', fontFamily: 'var(--font-fell)', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                {selected.subtitle}
              </p>

              {/* Spell motion diagram */}
              {selected.motionPath && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 14, borderRadius: 14, background: 'rgba(0,0,0,0.38)', border: '1px solid var(--border-subtle)', marginBottom: 14 }}>
                  <svg width="96" height="96" viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
                    <path d={selected.motionPath} fill="none" stroke={selected.color ?? '#ffe391'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 6" />
                  </svg>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Trace this wand gesture with confidence.</span>
                    <button
                      type="button"
                      className="gold-btn"
                      style={{ padding: '7px 14px', fontSize: '0.74rem' }}
                      onClick={() => soundEngine.playSpell(selected.sfxKey ?? 'lumos')}
                    >
                      <Sparkles size={13} /> Cast {selected.name}
                    </button>
                  </div>
                </div>
              )}

              <p style={{ margin: '0 0 14px', fontSize: '1.02rem', lineHeight: 1.6 }}>{selected.description}</p>

              {selected.quote && (
                <blockquote style={{ margin: '0 0 16px', padding: '10px 14px', borderLeft: '3px solid var(--accent)', fontFamily: 'var(--font-fell)', fontStyle: 'italic', color: '#e9d8b2', background: 'rgba(255,255,255,0.03)' }}>
                  “{selected.quote}”
                </blockquote>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
                {Object.entries(selected.details).map(([k, v]) => (
                  <div key={k} style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(0,0,0,0.28)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--accent)', textTransform: 'uppercase' }}>{k}</div>
                    <div style={{ fontSize: '0.92rem' }}>{v}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {selected.wandId && (
                  <button type="button" className="gold-btn" onClick={() => onNavigate(`/wands?wand=${selected.wandId}`)}>
                    <Wand2 size={14} /> Inspect 3D Wand
                  </button>
                )}
                {selected.mapCharacterId && (
                  <button type="button" className="ghost-btn" onClick={() => onNavigate(`/marauders-map?follow=${selected.mapCharacterId}`)}>
                    <Map size={14} /> Track on Marauder&apos;s Map
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
