import React, { useEffect, useState } from 'react';
import { Compass, Volume2, VolumeX } from 'lucide-react';
import { HOUSE_META, useWizard } from '../context/WizardContext';
import { soundEngine } from '../audio/soundEngine';
import { CastleAtlasDrawer } from './CastleAtlasDrawer';

const BASE = import.meta.env.BASE_URL;

export const PRIMARY_LINKS = [
  { path: '/', label: 'Great Hall' },
  { path: '/marauders-map', label: "Marauder's Map" },
  { path: '/wands', label: '3D Wands' },
  { path: '/encyclopedia', label: 'Wizarding Index' },
  { path: '/prophet', label: 'Daily Prophet' },
];

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<Props> = ({ currentPath, onNavigate }) => {
  const { house, points } = useWizard();
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(soundEngine.getState().isPlaying);

  useEffect(() => {
    return soundEngine.subscribe(() => setIsPlaying(soundEngine.getState().isPlaying));
  }, []);

  const activePoints =
    house === 'hogwarts'
      ? Object.values(points).reduce((a, b) => a + b, 0)
      : points[house];

  const crestSrc =
    house === 'hogwarts'
      ? `${BASE}images/crest-gryffindor.webp`
      : `${BASE}images/crest-${house}.webp`;

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <header className="hp-nav">
        <div className="hp-nav-inner">
          <a
            href={BASE}
            className="hp-brand"
            onClick={(e) => handleLink(e, '/')}
            title="Return to the Great Hall"
          >
            <img src={crestSrc} alt={`${HOUSE_META[house].name} crest`} className="hp-brand-crest" />
            <span className="hp-brand-text">The Hogwarts Codex</span>
          </a>

          <nav className="hp-links" aria-label="Primary navigation">
            {PRIMARY_LINKS.map((r) => {
              const active = currentPath === r.path;
              return (
                <a
                  key={r.path}
                  href={`${BASE.replace(/\/$/, '')}${r.path}`}
                  className={`hp-link ${active ? 'active' : ''}`}
                  onClick={(e) => handleLink(e, r.path)}
                >
                  {r.label}
                </a>
              );
            })}
          </nav>

          <div className="hp-nav-right">
            <span className="points-pill" title={`${HOUSE_META[house].name} Points`}>
              {activePoints} pts
            </span>

            <button
              type="button"
              className="audio-icon-btn"
              onClick={() => soundEngine.toggleMusic()}
              title={isPlaying ? 'Pause orchestral music' : 'Play Hedwig’s Theme'}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
            >
              {isPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <button
              type="button"
              className="atlas-btn"
              onClick={() => {
                soundEngine.playClick();
                setAtlasOpen(true);
              }}
              aria-label="Open Castle Atlas"
            >
              <Compass size={14} />
              <span>Atlas</span>
            </button>
          </div>
        </div>
      </header>

      <CastleAtlasDrawer
        open={atlasOpen}
        currentPath={currentPath}
        onClose={() => setAtlasOpen(false)}
        onNavigate={onNavigate}
      />
    </>
  );
};
