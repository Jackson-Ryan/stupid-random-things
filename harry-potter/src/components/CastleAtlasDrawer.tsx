import React from 'react';
import { ArrowUpRight, Compass, Sparkles, X } from 'lucide-react';
import { HOUSE_META, PlayableHouse, useWizard } from '../context/WizardContext';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL;

interface WingItem {
  path: string;
  title: string;
  subtitle: string;
  image: string;
}

const ATLAS_WINGS: WingItem[] = [
  { path: '/', title: 'The Great Hall', subtitle: 'Enchanted ceiling & House Cup', image: `${BASE}images/hero-great-hall.webp` },
  { path: '/marauders-map', title: "Marauder's Map", subtitle: 'Living floorplan & footsteps', image: `${BASE}images/wing-marauders-map.webp` },
  { path: '/wands', title: '3D Wand Vault', subtitle: '24 sculpted museum wands', image: `${BASE}images/wing-wands.webp` },
  { path: '/encyclopedia', title: 'Wizarding Index', subtitle: '169 illustrated lore entries', image: `${BASE}images/wing-codex.webp` },
  { path: '/prophet', title: 'The Daily Prophet', subtitle: 'Moving photos & timeline', image: `${BASE}images/wing-prophet.webp` },
  { path: '/sorting', title: 'Sorting & Patronus', subtitle: 'Ceremony & Acceptance Letter', image: `${BASE}images/wing-sorting.webp` },
  { path: '/duelling', title: 'Duelling Club', subtitle: 'Spell clashes & House points', image: `${BASE}images/wing-duelling.webp` },
  { path: '/magic-lab', title: 'Room of Requirement', subtitle: 'Arcane web-tech experiments', image: `${BASE}images/wing-arcane-lab.webp` },
];

const HOUSES: PlayableHouse[] = ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'];

interface Props {
  open: boolean;
  currentPath: string;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const CastleAtlasDrawer: React.FC<Props> = ({ open, currentPath, onClose, onNavigate }) => {
  const { house, setHouse, points, cursorTrail, setCursorTrail, secrets } = useWizard();

  if (!open) return null;

  return (
    <div className="atlas-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Castle Atlas navigation">
      <div className="atlas-drawer" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--gold-line)', paddingBottom: 14 }}>
          <div>
            <span className="eyebrow">
              <Compass size={12} /> Castle Atlas
            </span>
            <h2 style={{ fontSize: '1.35rem', color: '#f8f2e4', marginTop: 4 }}>Navigate Hogwarts</h2>
          </div>
          <button type="button" className="audio-icon-btn" onClick={onClose} aria-label="Close Castle Atlas">
            <X size={16} />
          </button>
        </div>

        {/* All 8 Illustrated Wing Links */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
          {ATLAS_WINGS.map((w) => {
            const active = currentPath === w.path;
            return (
              <button
                key={w.path}
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(w.path);
                }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '84px 1fr',
                  gap: 12,
                  alignItems: 'center',
                  padding: 8,
                  borderRadius: 4,
                  border: `1px solid ${active ? 'var(--gold-bright)' : 'rgba(201,162,75,0.2)'}`,
                  background: active ? 'rgba(201,162,75,0.14)' : 'rgba(21,26,46,0.58)',
                  color: 'inherit',
                  textAlign: 'left',
                }}
              >
                <img
                  src={w.image}
                  alt={w.title}
                  style={{ width: 84, height: 54, objectFit: 'cover', borderRadius: 2, border: '1px solid rgba(201,162,75,0.25)' }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.84rem', fontWeight: 600, color: active ? 'var(--gold-bright)' : '#f5efe2' }}>
                    {w.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {w.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* House Theme Switcher + Ledger */}
        <div style={{ borderTop: '1px solid var(--gold-line)', paddingTop: 18 }}>
          <span className="eyebrow" style={{ marginBottom: 12 }}>House Allegiance &amp; Ledger</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {HOUSES.map((h) => {
              const meta = HOUSE_META[h];
              const isSelected = house === h;
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHouse(h)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 10px',
                    borderRadius: 4,
                    border: `1px solid ${isSelected ? 'var(--gold-bright)' : 'rgba(201,162,75,0.22)'}`,
                    background: isSelected ? 'rgba(201,162,75,0.14)' : 'rgba(21,26,46,0.52)',
                    color: 'inherit',
                    textAlign: 'left',
                  }}
                >
                  <img src={`${BASE}images/crest-${h}.webp`} alt={`${meta.name} crest`} style={{ width: 34, height: 34, borderRadius: 4, objectFit: 'cover', flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.76rem', color: '#f8f2e4' }}>{meta.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--gold-bright)' }}>{points[h]} pts</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preferences & Portal Link */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--gold-line)', paddingTop: 16 }}>
          <button
            type="button"
            className="ghost-btn"
            style={{ justifyContent: 'space-between', width: '100%' }}
            onClick={() => {
              setCursorTrail(!cursorTrail);
              soundEngine.playClick();
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={14} /> Wand Cursor Sparks
            </span>
            <span style={{ color: cursorTrail ? 'var(--gold-bright)' : 'var(--text-muted)' }}>{cursorTrail ? 'ON' : 'OFF'}</span>
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--text-muted)', padding: '2px 4px' }}>
            <span>Secrets Discovered</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold-bright)' }}>{secrets.length} / 6</span>
          </div>

          <a
            href="/"
            className="ghost-btn"
            style={{ justifyContent: 'space-between', textDecoration: 'none', width: '100%', marginTop: 4 }}
          >
            <span>Stupid Random Things Portal</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
};
