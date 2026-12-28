import React, { useEffect, useRef, useState } from 'react';
import { Shield, Swords, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

const BASE = import.meta.env.BASE_URL;

interface Opponent {
  id: string;
  name: string;
  title: string;
  hp: number;
  color: string;
  spell: string;
}

const OPPONENTS: Opponent[] = [
  { id: 'draco', name: 'Draco Malfoy', title: 'Slytherin Duellist', hp: 85, color: '#4dd096', spell: 'Serpensortia' },
  { id: 'snape', name: 'Severus Snape', title: 'Potions Master', hp: 115, color: '#70cfff', spell: 'Sectumsempra' },
  { id: 'bellatrix', name: 'Bellatrix Lestrange', title: 'Death Eater Champion', hp: 130, color: '#c084fc', spell: 'Crucio' },
  { id: 'voldemort', name: 'Lord Voldemort', title: 'The Dark Lord', hp: 155, color: '#4df080', spell: 'Avada Kedavra' },
];

const PLAYER_SPELLS = [
  { key: '1', id: 'expelliarmus', name: 'Expelliarmus', dmg: 22, color: '#ff6464', note: 'Disarm & beam clash' },
  { key: '2', id: 'stupefy', name: 'Stupefy', dmg: 26, color: '#ff4f4f', note: 'Heavy stun jet' },
  { key: '3', id: 'protego', name: 'Protego', dmg: 0, color: '#7dd3fc', note: 'Block hit & heal +8' },
  { key: '4', id: 'patronum', name: 'Expecto Patronum', dmg: 30, color: '#cceaff', note: 'Radiant silver surge' },
  { key: '5', id: 'rictusempra', name: 'Rictusempra', dmg: 18, color: '#f9a8d4', note: 'Quick disrupting hex' },
];

export const DuellingPage: React.FC = () => {
  const { awardPoints } = useWizard();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [oppIdx, setOppIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(OPPONENTS[0].hp);
  const [shielded, setShielded] = useState(false);
  const [log, setLog] = useState('Raise your wand — choose a spell or press keys 1–5 to begin.');
  const [winner, setWinner] = useState<'player' | 'enemy' | null>(null);
  const fxRef = useRef({ beamColor: '#ff6464', enemyColor: '#4dd096', clash: 0, progress: 0, shield: 0 });

  const opp = OPPONENTS[oppIdx];

  const resetDuel = (idx = oppIdx) => {
    setOppIdx(idx);
    setPlayerHp(100);
    setEnemyHp(OPPONENTS[idx].hp);
    setShielded(false);
    setWinner(null);
    setLog(`Facing ${OPPONENTS[idx].name} — bow first, then strike.`);
    soundEngine.playClick();
  };

  const castMove = (sp: (typeof PLAYER_SPELLS)[number]) => {
    if (winner) return;
    soundEngine.playSpell(sp.id);
    fxRef.current.beamColor = sp.color;
    fxRef.current.enemyColor = opp.color;
    fxRef.current.progress = 1.0;

    let nextEnemyHp = enemyHp;
    let nextPlayerHp = playerHp;
    let nextShield = shielded;

    if (sp.id === 'protego') {
      nextShield = true;
      fxRef.current.shield = 1.0;
      nextPlayerHp = Math.min(100, playerHp + 8);
      setLog(`Protego! Silver shield raised (+8 HP).`);
    } else {
      const dmg = sp.dmg + Math.floor(Math.random() * 8);
      nextEnemyHp = Math.max(0, enemyHp - dmg);
      if (sp.id === 'expelliarmus' && Math.random() > 0.45) {
        fxRef.current.clash = 1.0;
        setLog(`PRIORI INCANTATEM! Golden dome erupts for ${dmg} damage!`);
      } else {
        setLog(`You cast ${sp.name} for ${dmg} damage!`);
      }
    }

    setEnemyHp(nextEnemyHp);
    if (nextEnemyHp <= 0) {
      setPlayerHp(nextPlayerHp);
      setWinner('player');
      awardPoints(40, `Defeated ${opp.name} in Duelling Club!`);
      return;
    }

    const rawOppDmg = 14 + oppIdx * 4 + Math.floor(Math.random() * 8);
    if (nextShield) {
      nextShield = false;
      setLog((prev) => `${prev} Your Shield Charm deflected ${opp.name}’s ${opp.spell}!`);
    } else {
      nextPlayerHp = Math.max(0, nextPlayerHp - rawOppDmg);
      setLog((prev) => `${prev} ${opp.name} counters with ${opp.spell} (-${rawOppDmg} HP).`);
    }
    setShielded(nextShield);
    setPlayerHp(nextPlayerHp);
    if (nextPlayerHp <= 0) {
      setWinner('enemy');
      soundEngine.playSpell('avada');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const hit = PLAYER_SPELLS.find((s) => s.key === e.key);
      if (hit) castMove(hit);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0b0e1b');
      bg.addColorStop(0.7, '#161428');
      bg.addColorStop(1, '#1d1614');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#2b2016';
      ctx.fillRect(42, h * 0.72, w - 84, h * 0.16);
      ctx.strokeStyle = 'rgba(201,162,75,0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, h * 0.72, w - 84, h * 0.16);

      const px = w * 0.18;
      const py = h * 0.56 + Math.sin(t * 2.2) * 3;
      ctx.fillStyle = '#ead8b8';
      ctx.beginPath(); ctx.arc(px, py - 24, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8d2034';
      ctx.beginPath(); ctx.moveTo(px - 24, h * 0.72); ctx.lineTo(px, py - 10); ctx.lineTo(px + 24, h * 0.72); ctx.fill();
      ctx.strokeStyle = '#f4d98c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px + 12, py); ctx.lineTo(px + 54, py - 12); ctx.stroke();

      const ex = w * 0.82;
      const ey = h * 0.56 + Math.cos(t * 2.0) * 3;
      ctx.fillStyle = '#dfd8cc';
      ctx.beginPath(); ctx.arc(ex, ey - 24, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#171924';
      ctx.beginPath(); ctx.moveTo(ex - 24, h * 0.72); ctx.lineTo(ex, ey - 10); ctx.lineTo(ex + 24, h * 0.72); ctx.fill();
      ctx.strokeStyle = fxRef.current.enemyColor; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ex - 12, ey); ctx.lineTo(ex - 54, ey - 12); ctx.stroke();

      const fx = fxRef.current;
      if (fx.progress > 0) {
        fx.progress = Math.max(0, fx.progress - 0.025);
        const midX = w * 0.5 + Math.sin(t * 28) * 18;
        ctx.save();
        ctx.lineWidth = 7 * fx.progress + 2;
        ctx.shadowBlur = 24;
        ctx.shadowColor = fx.beamColor;
        ctx.strokeStyle = fx.beamColor;
        ctx.beginPath(); ctx.moveTo(px + 54, py - 12); ctx.lineTo(midX, h * 0.51); ctx.stroke();
        ctx.shadowColor = fx.enemyColor;
        ctx.strokeStyle = fx.enemyColor;
        ctx.beginPath(); ctx.moveTo(ex - 54, ey - 12); ctx.lineTo(midX, h * 0.51); ctx.stroke();
        ctx.fillStyle = fx.clash > 0 ? '#ffe57f' : '#ffffff';
        ctx.shadowColor = '#ffd54f';
        ctx.shadowBlur = 32;
        ctx.beginPath(); ctx.arc(midX, h * 0.51, 18 + Math.sin(t * 36) * 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (fx.clash > 0) {
        fx.clash = Math.max(0, fx.clash - 0.015);
        ctx.save();
        ctx.strokeStyle = `rgba(244, 217, 140, ${fx.clash * 0.75})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.52, w * 0.28, h * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      if (fx.shield > 0) {
        fx.shield = Math.max(0, fx.shield - 0.012);
        ctx.save();
        ctx.strokeStyle = `rgba(125, 211, 252, ${fx.shield * 0.9})`;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(px + 34, py, 58, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 28, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/wing-duelling.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content">
          <span className="eyebrow">◆ The Great Hall Stage ◆</span>
          <h1>Hogwarts Duelling Club</h1>
          <p>Bow politely, then unleash hotkeys 1–5 against iconic rivals. Trigger Priori Incantatem golden beam clashes and win +40 House Points each victory.</p>
        </div>
      </section>

      <div className="container" style={{ maxWidth: 960 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          {OPPONENTS.map((o, i) => (
            <button key={o.id} type="button" className={`ghost-btn ${oppIdx === i ? 'active' : ''}`} onClick={() => resetDuel(i)}>
              <Swords size={13} /> {o.name}
            </button>
          ))}
        </div>

        <div className="velvet-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: '0.84rem', marginBottom: 6, color: '#f8f2e4' }}>
                <span>You {shielded ? '· Shielded' : ''}</span>
                <span style={{ color: 'var(--gold-bright)' }}>{playerHp} / 100 HP</span>
              </div>
              <div style={{ height: 8, borderRadius: 2, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                <div style={{ width: `${playerHp}%`, height: '100%', background: 'var(--gold-bright)', transition: 'width 300ms ease' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: '0.84rem', marginBottom: 6, color: '#f8f2e4' }}>
                <span>{opp.name}</span>
                <span style={{ color: opp.color }}>{enemyHp} / {opp.hp} HP</span>
              </div>
              <div style={{ height: 8, borderRadius: 2, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                <div style={{ width: `${(enemyHp / opp.hp) * 100}%`, height: '100%', background: opp.color, transition: 'width 300ms ease' }} />
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} width={880} height={320} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 4, border: '1px solid var(--gold-line)' }} />

          <p style={{ textAlign: 'center', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.22rem', color: 'var(--gold-bright)' }}>
            {log}
          </p>

          {!winner ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              {PLAYER_SPELLS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className="ghost-btn"
                  style={{ flexDirection: 'column', gap: 4, padding: '13px 10px', borderColor: `${sp.color}88` }}
                  onClick={() => castMove(sp)}
                >
                  <span style={{ color: sp.color, fontWeight: 700, fontSize: '0.73rem', display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                    {sp.id === 'protego' ? <Shield size={12} /> : <Zap size={12} />} {sp.key} · {sp.name === 'Expecto Patronum' ? 'Patronum' : sp.name}
                  </span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-body)', textTransform: 'none', letterSpacing: 0 }}>{sp.note}</span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 10 }}>
              <h2 style={{ fontSize: '2rem', color: 'var(--gold-bright)', marginBottom: 14 }}>
                {winner === 'player' ? 'Victory — Well Cast!' : 'Defeated — Rise Again!'}
              </h2>
              <button type="button" className="gold-btn" onClick={() => resetDuel(oppIdx)}>Duel Again</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
