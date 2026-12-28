import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Sparkles, Wand2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

interface SpellDef {
  id: string;
  name: string;
  gesture: string;
  effect: string;
  color: string;
}

const SPELLS: SpellDef[] = [
  { id: 'lumos', name: 'Lumos', gesture: 'Flick Up', effect: 'Wand-tip spotlight beam follows your cursor', color: '#ffe391' },
  { id: 'nox', name: 'Nox', gesture: 'Slash Down', effect: 'Dims the castle in enchanted twilight', color: '#94a3b8' },
  { id: 'leviosa', name: 'Wingardium Leviosa', gesture: 'Wide Arc', effect: 'Floats every card on the page gently upward', color: '#facc15' },
  { id: 'patronum', name: 'Expecto Patronum', gesture: 'Circle / Loop', effect: 'Silvery guardian burst across the Lab', color: '#93c5fd' },
  { id: 'expelliarmus', name: 'Expelliarmus', gesture: 'Zig-Zag', effect: 'Scarlet disarming shockwave', color: '#ff4b4b' },
  { id: 'finite', name: 'Finite Incantatem', gesture: 'Cross / Tap', effect: 'Clears all active page enchantments', color: '#e2e8f0' },
];

export const SpellGesturePad: React.FC = () => {
  const { activeSpell, triggerGlobalSpell, discoverSecret } = useWizard();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('Click a spell, draw a wand glyph below, or speak “Lumos!”');
  const [patronusFlash, setPatronusFlash] = useState(false);
  const recRef = useRef<unknown>(null);

  const castSpell = (id: string, source: string) => {
    if (id === 'finite') {
      triggerGlobalSpell(null);
      soundEngine.playSpell('protego');
      setTranscript(`Finite Incantatem (${source}) — enchantments lifted.`);
      return;
    }
    triggerGlobalSpell(id);
    if (id === 'patronum') {
      setPatronusFlash(true);
      window.setTimeout(() => setPatronusFlash(false), 1800);
      discoverSecret('patronus-lab', 'Conjured a Patronus', 20);
    }
    const found = SPELLS.find((s) => s.id === id);
    setTranscript(`Cast ${found?.name ?? id} via ${source}!`);
  };

  const matchSpeech = (text: string) => {
    const low = text.toLowerCase();
    if (low.includes('lumos')) castSpell('lumos', 'Voice');
    else if (low.includes('nox')) castSpell('nox', 'Voice');
    else if (low.includes('leviosa') || low.includes('wingardium')) castSpell('leviosa', 'Voice');
    else if (low.includes('patronum') || low.includes('expecto')) castSpell('patronum', 'Voice');
    else if (low.includes('expelliarmus')) castSpell('expelliarmus', 'Voice');
    else if (low.includes('finite')) castSpell('finite', 'Voice');
    else setTranscript(`Heard “${text}” — try “Lumos”, “Nox”, “Wingardium Leviosa”, or “Expecto Patronum”.`);
  };

  const toggleVoice = () => {
    const SR = (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SR) {
      setTranscript('Web Speech API unavailable in this browser — use the gesture pad or buttons!');
      return;
    }
    if (listening && recRef.current) {
      (recRef.current as { stop: () => void }).stop();
      setListening(false);
      return;
    }
    const rec = new SR() as {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      onend: () => void;
      onerror: () => void;
      start: () => void;
    };
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      const idx = e.results.length - 1;
      matchSpeech(e.results[idx][0].transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      setTranscript('Microphone access denied or unavailable. Gesture drawing still works!');
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
    setTranscript('Listening… Speak “Lumos”, “Nox”, “Wingardium Leviosa”, or “Expecto Patronum”!');
    soundEngine.playClick();
  };

  useEffect(() => {
    return () => {
      if (recRef.current) {
        try { (recRef.current as { stop: () => void }).stop(); } catch { /* noop */ }
      }
    };
  }, []);

  // Wand gesture drawing pad
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let drawing = false;
    let pts: { x: number; y: number }[] = [];

    const clear = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(212,175,55,0.16)';
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    clear();

    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / Math.max(1, r.width)) * canvas.width,
        y: ((e.clientY - r.top) / Math.max(1, r.height)) * canvas.height,
      };
    };

    const down = (e: PointerEvent) => {
      drawing = true;
      pts = [pos(e)];
      clear();
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drawing) return;
      const p = pos(e);
      const prev = pts[pts.length - 1];
      pts.push(p);
      ctx.strokeStyle = '#ffe391';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#d4af37';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    };
    const up = () => {
      if (!drawing) return;
      drawing = false;
      if (pts.length < 6) {
        castSpell('lumos', 'Tap');
        return;
      }
      const start = pts[0];
      const end = pts[pts.length - 1];
      const dy = end.y - start.y;
      const dx = end.x - start.x;
      const closeDist = Math.hypot(dx, dy);
      if (closeDist < 55 && pts.length > 18) castSpell('patronum', 'Circle Gesture');
      else if (dy < -55 && Math.abs(dx) < 80) castSpell('lumos', 'Upward Flick');
      else if (dy > 55 && Math.abs(dx) < 80) castSpell('nox', 'Downward Slash');
      else if (Math.abs(dx) > 100 && Math.abs(dy) < 60) castSpell('leviosa', 'Wide Swish');
      else castSpell('expelliarmus', 'Sharp Strike');
      window.setTimeout(clear, 650);
    };

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative' }}>
      {patronusFlash && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 70,
            background: 'radial-gradient(circle at 50% 50%, rgba(190, 232, 255, 0.55), transparent 65%)',
          }}
        />
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <button type="button" className="gold-btn" onClick={toggleVoice}>
          {listening ? <MicOff size={15} /> : <Mic size={15} />}
          {listening ? 'Stop Voice Spellcasting' : 'Speak a Spell (Microphone)'}
        </button>
        <span className="pill">
          <Wand2 size={12} /> Active: {activeSpell ?? 'None'}
        </span>
      </div>

      <p style={{ margin: 0, color: 'var(--accent-bright)', fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '1.08rem' }}>
        {transcript}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, alignItems: 'center' }}>
        <canvas
          ref={canvasRef}
          width={420}
          height={210}
          style={{
            width: '100%',
            height: 210,
            borderRadius: 16,
            border: '1px solid var(--border-gold)',
            background: 'rgba(8, 6, 13, 0.85)',
            touchAction: 'none',
            cursor: 'crosshair',
          }}
          aria-label="Draw wand gestures here"
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {SPELLS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`ghost-btn ${activeSpell === s.id ? 'active' : ''}`}
              style={{ flexDirection: 'column', alignItems: 'flex-start', borderRadius: 12, padding: '10px 12px', textAlign: 'left' }}
              onClick={() => castSpell(s.id, 'Spell Button')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: s.color, fontWeight: 700, fontSize: '0.76rem' }}>
                <Sparkles size={12} /> {s.name}
              </span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: 0 }}>
                {s.gesture}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
