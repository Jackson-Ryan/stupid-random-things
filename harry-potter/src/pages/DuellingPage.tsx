import React, { useEffect, useRef, useState } from 'react';
import { Shield, Swords, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

interface Opponent {
  id: string;
  name: string;
  title: string;
  hp: number;
  color: string;
  spell: string;
}

const OPPONENTS: Opponent[] = [
  { id: 'draco', name: 'Draco Malfoy', title: 'Slytherin Duellist', hp: 85, color: '#42b883', spell: 'Serpensortia' },
  { id: 'snape', name: 'Severus Snape', title: 'Potions Master', hp: 115, color: '#64d2ff', spell: 'Sectumsempra' },
  { id: 'bellatrix', name: 'Bellatrix Lestrange', title: 'Death Eater Champion', hp: 130, color: '#b552ff', spell: 'Crucio' },
  { id: 'voldemort', name: 'Lord Voldemort', title: 'The Dark Lord', hp: 155, color: '#39ff6d', spell: 'Avada Kedavra' },
];

const PLAYER_SPELLS = [
  { key: '1', id: 'expelliarmus', name: 'Expelliarmus', dmg: 22, color: '#ff4b4b', note: 'Disarm & beam clash' },
  { key: '2', id: 'stupefy', name: 'Stupefy', dmg: 26, color: '#ff2b2b', note: 'Heavy stun jet' },
  { key: '3', id: 'protego', name: 'Protego', dmg: 0, color: '#7dd3fc', note: 'Block next hit & heal +8' },
  { key: '4', id: 'patronum', name: 'Expecto Patronum', dmg: 30, color: '#c8ecff', note: 'Radiant silver surge' },
  { key: '5', id: 'rictusempra', name: 'Rictusempra', dmg: 18, color: '#f472b6', note: 'Quick disrupting hex' },
];

export const DuellingPage: React.FC = () => {
  const { awardPoints } = useWizard();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [oppIdx, setOppIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(OPPONENTS[0].hp);
  const [shielded, setShielded] = useState(false);
  const [log, setLog] = useState('Raise your wand! Choose a spell (or press keys 1–5) to begin the duel.');
  const [winner, setWinner] = useState<'player' | 'enemy' | null>(null);
  const fxRef = useRef<{ beamColor: string; enemyColor: string; clash: number; progress: number; shield: number }>({
    beamColor: '#ff4b4b',
    enemyColor: '#42b883',
    clash: 0,
    progress: 0,
    shield: 0,
  });

  const opp = OPPONENTS[oppIdx];

  const resetDuel = (idx = oppIdx) => {
    setOppIdx(idx);
    setPlayerHp(100);
    setEnemyHp(OPPONENTS[idx].hp);
    setShielded(false);
    setWinner(null);
    setLog(`Facing ${OPPONENTS[idx].name}! Bow first, then strike.`);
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
      setLog(`Protego! Silver shield raised (+8 HP). ${opp.name} prepares ${opp.spell}!`);
    } else {
      const dmg = sp.dmg + Math.floor(Math.random() * 8);
      nextEnemyHp = Math.max(0, enemyHp - dmg);
      if (sp.id === 'expelliarmus' && Math.random() > 0.45) {
        fxRef.current.clash = 1.0;
        setLog(`PRIORI INCANTATEM! Golden dome erupts as your ${sp.name} meets ${opp.spell} for ${dmg} damage!`);
      } else {
        setLog(`You cast ${sp.name} for ${dmg} damage!`);
      }
    }

    setEnemyHp(nextEnemyHp);
    if (nextEnemyHp <= 0) {
      setPlayerHp(nextPlayerHp);
      setWinner('player');
      awardPoints(40, `Defeated ${opp.name} in the Duelling Club!`);
      return;
    }

    // Opponent counter-attack
    const rawOppDmg = 14 + oppIdx * 4 + Math.floor(Math.random() * 8);
    if (nextShield) {
      nextShield = false;
      setLog((prev) => `${prev} Your Shield Charm deflected ${opp.name}’s ${opp.spell}!`);
    } else {
      nextPlayerHp = Math.max(0, nextPlayerHp - rawOppDmg);
      setLog((prev) => `${prev} ${opp.name} strikes back with ${opp.spell} (-${rawOppDmg} HP).`);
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

  // Animated Canvas Duelling Stage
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
      bg.addColorStop(0, '#0e0918');
      bg.addColorStop(0.7, '#1a1126');
      bg.addColorStop(1, '#261812');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Duelling catwalk runway
      ctx.fillStyle = '#332215';
      ctx.fillRect(40, h * 0.72, w - 80, h * 0.16);
      ctx.strokeStyle = 'rgba(212,175,55,0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(40, h * 0.72, w - 80, h * 0.16);

      // Player silhouette (left)
      const px = w * 0.18;
      const py = h * 0.56 + Math.sin(t * 2.2) * 3;
      ctx.fillStyle = '#e5d4b0';
      ctx.beginPath(); ctx.arc(px, py - 24, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9b1b30';
      ctx.beginPath(); ctx.moveTo(px - 22, h * 0.72); ctx.lineTo(px, py - 10); ctx.lineTo(px + 22, h * 0.72); ctx.fill();
      ctx.strokeStyle = '#ffe391'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px + 12, py); ctx.lineTo(px + 54, py - 12); ctx.stroke();

      // Enemy silhouette (right)
      const ex = w * 0.82;
      const ey = h * 0.56 + Math.cos(t * 2.0) * 3;
      ctx.fillStyle = '#d8d4cc';
      ctx.beginPath(); ctx.arc(ex, ey - 24, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#18141f';
      ctx.beginPath(); ctx.moveTo(ex - 24, h * 0.72); ctx.lineTo(ex, ey - 10); ctx.lineTo(ex + 24, h * 0.72); ctx.fill();
      ctx.strokeStyle = fxRef.current.enemyColor; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ex - 12, ey); ctx.lineTo(ex - 54, ey - 12); ctx.stroke();

      // Active beam clash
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

        // Central collision starburst
        ctx.fillStyle = fx.clash > 0 ? '#ffe57f' : '#ffffff';
        ctx.shadowColor = '#ffd54f';
        ctx.shadowBlur = 32;
        ctx.beginPath(); ctx.arc(midX, h * 0.51, 18 + Math.sin(t * 36) * 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (fx.clash > 0) {
        fx.clash = Math.max(0, fx.clash - 0.015);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 130, ${fx.clash * 0.7})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.52, w * 0.28, h * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (fx.shield > 0) {
        fx.shield = Math.max(0, fx.shield - 0.012);
        ctx.save();
        ctx.strokeStyle = `rgba(125, 211, 252, ${fx.shield * 0.9})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(px + 34, py, 58, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="page-shell">
      <div className="container" style={{ maxWidth: 940 }}>
        <div className="section-header" style={{ paddingBottom: 14 }}>
          <h1 className="display-title">Hogwarts Duelling Club</h1>
          <p>Challenge dark wizards &amp; rivals on the Great Hall runway. Watch for Priori Incantatem clashes and earn +40 House Points per victory!</p>
        </div>

        {/* Opponent picker */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {OPPONENTS.map((o, i) => (
            <button key={o.id} type="button" className={`ghost-btn ${oppIdx === i ? 'active' : ''}`} onClick={() => resetDuel(i)}>
              <Swords size={13} /> {o.name}
            </button>
          ))}
        </div>

        <div className="ornate-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Health Bars */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: '0.86rem', marginBottom: 6 }}>
                <span>You {shielded ? '🛡️' : ''}</span>
                <span>{playerHp} / 100 HP</span>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                <div style={{ width: `${playerHp}%`, height: '100%', background: '#d4af37', transition: 'width 300ms ease' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: '0.86rem', marginBottom: 6 }}>
                <span>{opp.name}</span>
                <span>{enemyHp} / {opp.hp} HP</span>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                <div style={{ width: `${(enemyHp / opp.hp) * 100}%`, height: '100%', background: opp.color, transition: 'width 300ms ease' }} />
              </div>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={880}
            height={320}
            style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 14, border: '1px solid var(--border-gold)' }}
          />

          <p style={{ margin: 0, textAlign: 'center', fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '1.12rem', color: 'var(--accent-bright)' }}>
            {log}
          </p>

          {!winner ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              {PLAYER_SPELLS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className="ghost-btn"
                  style={{ flexDirection: 'column', borderRadius: 12, padding: '12px 10px', borderColor: `${sp.color}66` }}
                  onClick={() => castMove(sp)}
                >
                  <span style={{ color: sp.color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                    {sp.id === 'protego' ? <Shield size={13} /> : <Zap size={13} />} [{sp.key}] {sp.name}
                  </span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>{sp.note}</span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 12 }}>
              <h2 className="display-title" style={{ fontSize: '2rem', marginBottom: 12 }}>
                {winner === 'player' ? 'VICTORY! Well Cast!' : 'Defeated — Rise Again!'}
              </h2>
              <button type="button" className="gold-btn" onClick={() => resetDuel(oppIdx)}>
                Duel Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
