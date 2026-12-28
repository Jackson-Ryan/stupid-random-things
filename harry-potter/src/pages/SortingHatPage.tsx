import React, { useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { HOUSE_DOSSIERS, PATRONUS_LIST, PATRONUS_QUESTIONS, PatronusProfile, SORTING_QUESTIONS } from '../data/sorting';
import { HOUSE_META, PlayableHouse, useWizard } from '../context/WizardContext';
import { soundEngine } from '../audio/soundEngine';

export const SortingHatPage: React.FC = () => {
  const { setHouse, awardPoints } = useWizard();
  const [tab, setTab] = useState<'sorting' | 'patronus'>('sorting');

  // Sorting state
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<PlayableHouse, number>>({ gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 });
  const [result, setResult] = useState<PlayableHouse | null>(null);
  const [wizardName, setWizardName] = useState('Young Witch or Wizard');
  const letterRef = useRef<HTMLCanvasElement | null>(null);

  // Patronus state
  const [pStep, setPStep] = useState(0);
  const [pElements, setPElements] = useState<Record<string, number>>({});
  const [patronus, setPatronus] = useState<PatronusProfile | null>(null);

  const answerSorting = (pts: Partial<Record<PlayableHouse, number>>) => {
    soundEngine.playClick();
    const next = { ...scores };
    (Object.keys(pts) as PlayableHouse[]).forEach((h) => {
      next[h] += pts[h] ?? 0;
    });
    setScores(next);
    if (step + 1 >= SORTING_QUESTIONS.length) {
      const winner = (Object.entries(next).sort((a, b) => b[1] - a[1])[0][0]) as PlayableHouse;
      setResult(winner);
      soundEngine.playFanfare();
      awardPoints(25, 'Sorted by the Hat!', winner);
    } else {
      setStep(step + 1);
    }
  };

  const resetSorting = () => {
    setStep(0);
    setScores({ gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 });
    setResult(null);
  };

  const downloadLetter = () => {
    const canvas = letterRef.current ?? document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 960, 1120);
    grad.addColorStop(0, '#f4e7c3');
    grad.addColorStop(0.55, '#e5d1a1');
    grad.addColorStop(1, '#cfb47e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 1120);

    ctx.strokeStyle = '#6f4c24';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 888, 1048);
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, 864, 1024);

    // Header
    ctx.fillStyle = '#331e0e';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('HOGWARTS SCHOOL OF', 480, 130);
    ctx.fillText('WITCHCRAFT AND WIZARDRY', 480, 174);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Headmaster: Albus Dumbledore (Order of Merlin, First Class)', 480, 224);

    // Body
    ctx.textAlign = 'left';
    ctx.font = '24px Georgia, serif';
    const lines = [
      `Dear ${wizardName || 'Student'},`,
      '',
      'We are pleased to inform you that you have been accepted at',
      'Hogwarts School of Witchcraft and Wizardry.',
      '',
      result ? `The Sorting Hat has already whispered: ${HOUSE_DOSSIERS[result].name.toUpperCase()}!` : 'Please find enclosed a list of all necessary books and equipment.',
      '',
      'Term begins on 1 September. We await your owl by no later',
      'than 31 July. The scarlet Hogwarts Express departs promptly',
      'from Platform 9¾ at King’s Cross Station at 11 o’clock.',
      '',
      'Yours sincerely,',
      'Minerva McGonagall',
      'Deputy Headmistress',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 110, 320 + i * 44));

    // Wax Seal
    ctx.fillStyle = '#8e1d26';
    ctx.beginPath();
    ctx.arc(760, 920, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(760, 920, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8e6a0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('H', 760, 935);

    const a = document.createElement('a');
    a.download = `hogwarts-letter-${(wizardName || 'student').toLowerCase().replace(/\s+/g, '-')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    soundEngine.playParchment();
  };

  const answerPatronus = (element: PatronusProfile['element']) => {
    soundEngine.playClick();
    const next = { ...pElements, [element]: (pElements[element] ?? 0) + 1 };
    setPElements(next);
    if (pStep + 1 >= PATRONUS_QUESTIONS.length) {
      const topEl = Object.entries(next).sort((a, b) => b[1] - a[1])[0][0] as PatronusProfile['element'];
      const pool = PATRONUS_LIST.filter((p) => p.element === topEl);
      const chosen = pool[Math.floor(Math.random() * pool.length)] ?? PATRONUS_LIST[0];
      setPatronus(chosen);
      soundEngine.playSpell('patronum');
    } else {
      setPStep(pStep + 1);
    }
  };

  const totalScore = Math.max(1, Object.values(scores).reduce((a, b) => a + b, 0));

  return (
    <div className="page-shell">
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="section-header" style={{ textAlign: 'center', alignItems: 'center' }}>
          <h1 className="display-title">Sorting Hat &amp; Patronus</h1>
          <p>Sit upon the stool, discover your true Hogwarts House, download your official acceptance letter, or conjure your corporeal Patronus.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button type="button" className={`ghost-btn ${tab === 'sorting' ? 'active' : ''}`} onClick={() => setTab('sorting')}>
              Sorting Hat Ceremony
            </button>
            <button type="button" className={`ghost-btn ${tab === 'patronus' ? 'active' : ''}`} onClick={() => setTab('patronus')}>
              Expecto Patronum Quiz
            </button>
          </div>
        </div>

        <canvas ref={letterRef} style={{ display: 'none' }} />

        {tab === 'sorting' ? (
          <div className="ornate-card" style={{ padding: 30, textAlign: 'center' }}>
            {/* Animated SVG Sorting Hat */}
            <svg width="110" height="90" viewBox="0 0 120 96" style={{ marginBottom: 14, animation: 'floatSlow 4s ease-in-out infinite' }} aria-hidden="true">
              <path d="M12 78 Q60 66 108 78 Q88 86 60 88 Q32 86 12 78 Z" fill="#4a311e" stroke="#8a6239" strokeWidth="2" />
              <path d="M26 72 L46 28 Q58 6 76 14 Q62 24 68 38 L94 72 Z" fill="#593c24" stroke="#a67c46" strokeWidth="2" />
              <path d="M40 54 Q60 44 80 54" fill="none" stroke="#24150a" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M46 66 Q60 60 74 66" fill="none" stroke="#24150a" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            {!result ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <span className="pill" style={{ alignSelf: 'center' }}>Question {step + 1} / {SORTING_QUESTIONS.length}</span>
                <h2 style={{ fontSize: '1.42rem', color: 'var(--accent-bright)' }}>{SORTING_QUESTIONS[step].prompt}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10, maxWidth: 640, margin: '0 auto', width: '100%' }}>
                  {SORTING_QUESTIONS[step].options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="ghost-btn"
                      style={{ borderRadius: 12, padding: '14px 18px', fontSize: '0.96rem', textAlign: 'left', justifyContent: 'flex-start', fontFamily: 'var(--font-body)' }}
                      onClick={() => answerSorting(opt.scores)}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
                <span className="pill" style={{ borderColor: HOUSE_META[result].color, color: HOUSE_META[result].color }}>
                  The Hat Has Decided!
                </span>
                <h2 className="display-title" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)' }}>
                  {HOUSE_META[result].crest} {HOUSE_DOSSIERS[result].name}!
                </h2>
                <p style={{ maxWidth: 560, margin: 0, fontSize: '1.08rem', fontStyle: 'italic' }}>
                  {HOUSE_DOSSIERS[result].description}
                </p>

                {/* Trait Breakdown Bars */}
                <div style={{ width: 'min(480px, 100%)', display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                  {(['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as PlayableHouse[]).map((h) => {
                    const pct = Math.round((scores[h] / totalScore) * 100);
                    return (
                      <div key={h} style={{ display: 'grid', gridTemplateColumns: '104px 1fr 42px', gap: 10, alignItems: 'center', fontSize: '0.88rem' }}>
                        <span style={{ textAlign: 'left' }}>{HOUSE_META[h].name}</span>
                        <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: HOUSE_META[h].color }} />
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>

                {/* Personalized Letter Generator */}
                <div style={{ marginTop: 14, width: 'min(480px, 100%)', padding: 18, borderRadius: 14, border: '1px solid var(--border-gold)', background: 'rgba(0,0,0,0.3)' }}>
                  <label style={{ display: 'block', marginBottom: 8, fontFamily: 'var(--font-heading)', fontSize: '0.82rem', color: 'var(--accent-bright)' }}>
                    Personalize Your Hogwarts Acceptance Letter
                  </label>
                  <input
                    type="text"
                    value={wizardName}
                    onChange={(e) => setWizardName(e.target.value)}
                    placeholder="Enter your name…"
                    style={{ width: '100%', padding: '9px 14px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.45)', color: '#fff', marginBottom: 12 }}
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                    <button type="button" className="gold-btn" onClick={() => setHouse(result)}>
                      Apply {HOUSE_DOSSIERS[result].name} Theme
                    </button>
                    <button type="button" className="ghost-btn" onClick={downloadLetter}>
                      <Download size={14} /> Download Letter PNG
                    </button>
                  </div>
                </div>

                <button type="button" className="ghost-btn" onClick={resetSorting}>
                  Take Ceremony Again
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="ornate-card" style={{ padding: 30, textAlign: 'center' }}>
            {!patronus ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <span className="pill" style={{ alignSelf: 'center' }}>Memory {pStep + 1} / {PATRONUS_QUESTIONS.length}</span>
                <h2 style={{ fontSize: '1.42rem', color: '#bfe0ff' }}>{PATRONUS_QUESTIONS[pStep].prompt}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10, maxWidth: 560, margin: '0 auto', width: '100%' }}>
                  {PATRONUS_QUESTIONS[pStep].options.map((o, i) => (
                    <button key={i} type="button" className="ghost-btn" style={{ padding: '14px 18px', borderRadius: 12, fontFamily: 'var(--font-body)', fontSize: '0.98rem' }} onClick={() => answerPatronus(o.element)}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
                <span className="pill" style={{ color: '#c4e7ff', borderColor: '#7dd3fc' }}>
                  <Sparkles size={12} /> Corporeal Patronus · {patronus.rarity}
                </span>
                <svg width="240" height="190" viewBox="0 0 100 100" style={{ filter: 'drop-shadow(0 0 18px #7dd3fc)' }}>
                  <polyline
                    points={patronus.constellation.map((p) => p.join(',')).join(' ')}
                    fill="none"
                    stroke="#bce6ff"
                    strokeWidth="1.6"
                    opacity="0.85"
                  />
                  {patronus.constellation.map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#ffffff" />
                  ))}
                </svg>
                <h2 className="display-title" style={{ fontSize: '2.4rem' }}>{patronus.name}</h2>
                <p style={{ maxWidth: 460, margin: 0, color: '#cfe8ff', fontStyle: 'italic' }}>{patronus.meaning}</p>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => { setPStep(0); setPElements({}); setPatronus(null); }}
                >
                  Conjure Another Memory
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
