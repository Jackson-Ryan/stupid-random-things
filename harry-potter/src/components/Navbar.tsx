import React, { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { HOUSE_META, HouseTheme, useWizard } from '../context/WizardContext';

export interface RouteItem {
  path: string;
  label: string;
  short: string;
}

export const ROUTES: RouteItem[] = [
  { path: '/', label: 'Great Hall', short: 'Hall' },
  { path: '/marauders-map', label: "Marauder's Map", short: 'Map' },
  { path: '/wands', label: '3D Wands', short: 'Wands' },
  { path: '/encyclopedia', label: 'Codex', short: 'Codex' },
  { path: '/magic-lab', label: 'Arcane Lab', short: 'Lab' },
  { path: '/sorting', label: 'Sorting', short: 'Sorting' },
  { path: '/prophet', label: 'Prophet', short: 'Prophet' },
  { path: '/duelling', label: 'Duelling', short: 'Duel' },
];

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const HOUSE_COLORS: { id: HouseTheme; bg: string }[] = [
  { id: 'hogwarts', bg: '#d4af37' },
  { id: 'gryffindor', bg: '#c42b3c' },
  { id: 'slytherin', bg: '#2ea072' },
  { id: 'ravenclaw', bg: '#4c94f6' },
  { id: 'hufflepuff', bg: '#eab308' },
];

export const Navbar: React.FC<Props> = ({ currentPath, onNavigate }) => {
  const { house, setHouse, points, cursorTrail, setCursorTrail } = useWizard();
  const [menuOpen, setMenuOpen] = useState(false);

  const activePoints = house === 'hogwarts' ? Object.values(points).reduce((a, b) => a + b, 0) : points[house];

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="hp-nav">
      <div className="hp-nav-inner">
        <a
          href={`${import.meta.env.BASE_URL}`}
          className="hp-brand"
          onClick={(e) => handleLink(e, '/')}
          title="Return to the Great Hall"
        >
          <span className="hp-brand-crest" aria-hidden="true">
            {HOUSE_META[house].crest}
          </span>
          <span className="hp-brand-text">Hogwarts Codex</span>
        </a>

        <nav className={`hp-links ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
          {ROUTES.map((r) => {
            const active = currentPath === r.path;
            return (
              <a
                key={r.path}
                href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${r.path}`}
                className={`hp-link ${active ? 'active' : ''}`}
                onClick={(e) => handleLink(e, r.path)}
              >
                {r.label}
              </a>
            );
          })}
          <a href="/" className="hp-link" style={{ opacity: 0.72 }} title="Back to Stupid Random Things portal">
            ← Portal
          </a>
        </nav>

        <div className="hp-nav-right">
          <div className="house-dots" title="Switch House Theme">
            {HOUSE_COLORS.map((h) => (
              <button
                key={h.id}
                type="button"
                className={`house-dot ${house === h.id ? 'active' : ''}`}
                style={{ background: h.bg, color: h.bg }}
                aria-label={`Switch to ${HOUSE_META[h.id].name} theme`}
                title={HOUSE_META[h.id].name}
                onClick={() => setHouse(h.id)}
              />
            ))}
          </div>

          <button
            type="button"
            className="audio-icon-btn"
            style={{
              width: 30,
              height: 30,
              opacity: cursorTrail ? 1 : 0.45,
            }}
            onClick={() => setCursorTrail(!cursorTrail)}
            title={cursorTrail ? 'Disable wand cursor sparks' : 'Enable wand cursor sparks'}
            aria-label="Toggle wand cursor sparks"
          >
            <Sparkles size={14} />
          </button>

          <span className="points-pill" title={`${HOUSE_META[house].name} Points`}>
            {activePoints} pts
          </span>

          <button
            type="button"
            className="audio-icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
};
