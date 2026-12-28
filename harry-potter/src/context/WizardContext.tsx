import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

export type HouseTheme = 'hogwarts' | 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';
export type PlayableHouse = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';

export interface ToastItem {
  id: number;
  text: string;
}

export const HOUSE_META: Record<HouseTheme, { name: string; color: string; crest: string; motto: string }> = {
  hogwarts: { name: 'Hogwarts', color: '#d4af37', crest: '⚡', motto: 'Draco Dormiens Nunquam Titillandus' },
  gryffindor: { name: 'Gryffindor', color: '#c42b3c', crest: '🦁', motto: 'Courage, Nerve & Chivalry' },
  slytherin: { name: 'Slytherin', color: '#2ea072', crest: '🐍', motto: 'Ambition, Cunning & Resourcefulness' },
  ravenclaw: { name: 'Ravenclaw', color: '#4c94f6', crest: '🦅', motto: 'Wit Beyond Measure Is Man’s Greatest Treasure' },
  hufflepuff: { name: 'Hufflepuff', color: '#eab308', crest: '🦡', motto: 'Just, Loyal & Unafraid of Toil' },
};

interface WizardState {
  house: HouseTheme;
  setHouse: (h: HouseTheme) => void;
  points: Record<PlayableHouse, number>;
  awardPoints: (amount: number, reason: string, targetHouse?: PlayableHouse) => void;
  cursorTrail: boolean;
  setCursorTrail: (enabled: boolean) => void;
  secrets: string[];
  discoverSecret: (id: string, label: string, pts?: number) => void;
  activeSpell: string | null;
  triggerGlobalSpell: (spell: string | null) => void;
  toasts: ToastItem[];
}

const DEFAULT_POINTS: Record<PlayableHouse, number> = {
  gryffindor: 420,
  slytherin: 410,
  ravenclaw: 395,
  hufflepuff: 380,
};

const STORAGE_KEY = 'hogwarts_codex_state_v1';

const WizardContext = createContext<WizardState | null>(null);

export const WizardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [house, setHouseState] = useState<HouseTheme>('hogwarts');
  const [points, setPoints] = useState<Record<PlayableHouse, number>>(DEFAULT_POINTS);
  const [cursorTrail, setCursorTrailState] = useState(true);
  const [secrets, setSecrets] = useState<string[]>([]);
  const [activeSpell, setActiveSpell] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.house) setHouseState(parsed.house);
        if (parsed.points) setPoints({ ...DEFAULT_POINTS, ...parsed.points });
        if (typeof parsed.cursorTrail === 'boolean') setCursorTrailState(parsed.cursorTrail);
        if (Array.isArray(parsed.secrets)) setSecrets(parsed.secrets);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.house = house;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ house, points, cursorTrail, secrets }));
    } catch {
      // ignore storage errors
    }
  }, [house, points, cursorTrail, secrets]);

  // Global active spell body classes
  useEffect(() => {
    document.body.classList.remove('spell-leviosa', 'spell-nox');
    if (activeSpell === 'leviosa') document.body.classList.add('spell-leviosa');
    if (activeSpell === 'nox') document.body.classList.add('spell-nox');
    return () => {
      document.body.classList.remove('spell-leviosa', 'spell-nox');
    };
  }, [activeSpell]);

  const pushToast = useCallback((text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const setHouse = useCallback((h: HouseTheme) => {
    setHouseState(h);
    soundEngine.playClick();
    pushToast(`Theme shifted to ${HOUSE_META[h].crest} ${HOUSE_META[h].name}`);
  }, [pushToast]);

  const awardPoints = useCallback((amount: number, reason: string, targetHouse?: PlayableHouse) => {
    const dest: PlayableHouse = targetHouse ?? (house === 'hogwarts' ? 'gryffindor' : house);
    setPoints((prev) => ({ ...prev, [dest]: Math.max(0, prev[dest] + amount) }));
    soundEngine.playFanfare();
    pushToast(`+${amount} points to ${HOUSE_META[dest].name}! ${reason}`);
  }, [house, pushToast]);

  const discoverSecret = useCallback((id: string, label: string, pts = 15) => {
    setSecrets((prev) => {
      if (prev.includes(id)) return prev;
      const dest: PlayableHouse = house === 'hogwarts' ? 'gryffindor' : house;
      setPoints((p) => ({ ...p, [dest]: p[dest] + pts }));
      soundEngine.playFanfare();
      pushToast(`Secret Unlocked: ${label} (+${pts} pts)`);
      return [...prev, id];
    });
  }, [house, pushToast]);

  const setCursorTrail = useCallback((enabled: boolean) => {
    setCursorTrailState(enabled);
  }, []);

  const triggerGlobalSpell = useCallback((spell: string | null) => {
    setActiveSpell(spell);
    if (spell) {
      soundEngine.playSpell(spell);
      if (spell !== 'lumos' && spell !== 'nox' && spell !== 'leviosa') {
        window.setTimeout(() => setActiveSpell((curr) => (curr === spell ? null : curr)), 2600);
      }
    }
  }, []);

  return (
    <WizardContext.Provider
      value={{
        house,
        setHouse,
        points,
        awardPoints,
        cursorTrail,
        setCursorTrail,
        secrets,
        discoverSecret,
        activeSpell,
        triggerGlobalSpell,
        toasts,
      }}
    >
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="points-toast">
            {t.text}
          </div>
        ))}
      </div>
    </WizardContext.Provider>
  );
};

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error('useWizard must be used within WizardProvider');
  return ctx;
}
