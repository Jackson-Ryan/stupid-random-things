import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { HOUSE_DOSSIERS, PATRONUS_LIST, PATRONUS_QUESTIONS, PatronusProfile, SORTING_QUESTIONS } from '../data/sorting';
import { HOUSE_META, PlayableHouse, useWizard } from '../context/WizardContext';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL;

export const SortingHatPage: React.FC = () => {
  const { setHouse, awardPoints } = useWizard();
  const [tab, setTab] = useState<'sorting' | 'patronus'>('sorting');

  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<PlayableHouse, number>>({ gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 });
  const [result, setResult] = useState<PlayableHouse | null>(null);
  const [wizardName, setWizardName] = useState('Clara Finch');
  const [letterPreview, setLetterPreview] = useState<string | null>(null);
  const letterRef = useRef<HTMLCanvasElement | null>(null);

  const [pStep, setPStep] = useState(0);
  const [pElements, setPElements] = useState<Record<string, number>>({});
  const [patronus, setPatronus] = useState<PatronusProfile | null>(null);

  const drawAcceptanceLetter = async (name: string, houseRes: PlayableHouse | null) => {
    const canvas = letterRef.current;
    if (!canvas) return;
    canvas.width = 960;
    canvas.height = 1140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load real aged vellum backdrop
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 0, 0, 960, 1140);
        resolve();
      };
      img.onerror = () => {
        const grad = ctx.createLinearGradient(0, 0, 960, 1140);
        grad.addColorStop(0, '#f4e7c3');
        grad.addColorStop(1, '#cfb47e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 960, 1140);
        resolve();
      };
      img.src = `${BASE}images/vellum-parchment.webp`;
    });

    // Subtle dark patina frame
    ctx.strokeStyle = '#5c3c1b';
    ctx.lineWidth = 5;
    ctx.strokeRect(40, 40, 880, 1060);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, 856, 1036);

    // Header Crest emblem circle
    ctx.strokeStyle = '#755025';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(480, 128, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2c190a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('H', 480, 141);

    ctx.font = 'bold 31px Georgia, serif';
    ctx.fillText('HOGWARTS SCHOOL OF', 480, 212);
    ctx.fillText('WITCHCRAFT AND WIZARDRY', 480, 250);
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#55381b';
    ctx.fillText('Headmaster: Albus Dumbledore (Order of Merlin, First Class)', 480, 290);

    ctx.strokeStyle = '#8b6532';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(160, 322);
    ctx.lineTo(800, 322);
    ctx.stroke();

    ctx.fillStyle = '#231409';
    ctx.textAlign = 'left';
    ctx.font = '24px Georgia, serif';
    const lines = [
      `Dear ${name || 'Young Witch or Wizard'},`,
      '',
      'We are pleased to inform you that you have a place at',
      'Hogwarts School of Witchcraft and Wizardry.',
      '',
      houseRes
        ? `The Sorting Hat has spoken: welcome to ${HOUSE_DOSSIERS[houseRes].name.toUpperCase()}!`
        : 'Please find enclosed a list of all necessary books and equipment.',
      '',
      'Term begins on 1 September. We await your owl by no later',
      'than 31 July. The scarlet Hogwarts Express departs promptly',
      'from Platform 9¾ at King’s Cross Station at 11 o’clock.',
      '',
      'Yours sincerely,',
      '',
      'Minerva McGonagall',
      'Deputy Headmistress',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 118, 392 + i * 40));

    // Wax Seal
    ctx.fillStyle = '#7c1922';
    ctx.beginPath();
    ctx.arc(746, 946, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a24b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(746, 946, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f6e1a4';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('H', 746, 960);

    try {
      setLetterPreview(canvas.toDataURL('image/png'));
    } catch {
      // noop
    }
  };

  useEffect(() => {
    void drawAcceptanceLetter(wizardName, result);
  }, [wizardName, result]);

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

  const downloadLetter = () => {
    if (!letterPreview) return;
    const a = document.createElement('a');
    a.download = `hogwarts-letter-${(wizardName || 'student').toLowerCase().replace(/\s+/g, '-')}.png`;
    a.href = letterPreview;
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
      setPatronus(pool[Math.floor(Math.random() * pool.length)] ?? PATRONUS_LIST[0]);
      soundEngine.playSpell('patronum');
    } else {
      setPStep(pStep + 1);
    }
  };

  const totalScore = Math.max(1, Object.values(scores).reduce((a, b) => a + b, 0));

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 32, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/wing-sorting.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content">
          <span className="eyebrow">◆ The Great Hall Stool ◆</span>
          <h1>Sorting Hat &amp; Patronus</h1>
          <p>Take your seat beneath the enchanted ceiling to be placed in your true House, customize a print-worthy Hogwarts Acceptance Letter on vellum, or reveal your corporeal Patronus.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <button type="button" className={`ghost-btn ${tab === 'sorting' ? 'active' : ''}`} onClick={() => setTab('sorting')}>
              Sorting Ceremony
            </button>
            <button type="button" className={`ghost-btn ${tab === 'patronus' ? 'active' : ''}`} onClick={() => setTab('patronus')}>
              Expecto Patronum
            </button>
          </div>
        </div>
      </section>

      <canvas ref={letterRef} style={{ display: 'none' }} />

      <div className="container">
        {tab === 'sorting' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(300px, 0.85fr)', gap: 26, alignItems: 'start' }} className="sorting-grid">
            {/* Ceremony Panel */}
            <div className="velvet-panel" style={{ padding: 34, textAlign: 'center' }}>
              {!result ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <span className="pill" style={{ alignSelf: 'center' }}>Question {step + 1} of {SORTING_QUESTIONS.length}</span>
                  <h2 style={{ fontSize: 'clamp(1.32rem, 2.2vw, 1.7rem)', color: '#f8f2e4', lineHeight: 1.35 }}>
                    {SORTING_QUESTIONS[step].prompt}
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10, marginTop: 4 }}>
                    {SORTING_QUESTIONS[step].options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="ghost-btn"
                        style={{
                          padding: '15px 18px',
                          textAlign: 'left',
                          justifyContent: 'flex-start',
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.96rem',
                          textTransform: 'none',
                          letterSpacing: 0,
                          lineHeight: 1.45,
                        }}
                        onClick={() => answerSorting(opt.scores)}
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
                  <img
                    src={`${BASE}images/crest-${result}.webp`}
                    alt={`${HOUSE_DOSSIERS[result].name} crest`}
                    style={{ width: 148, height: 148, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--gold-bright)', boxShadow: '0 16px 40px rgba(0,0,0,0.55)' }}
                  />
                  <div>
                    <span className="eyebrow">The Hat Has Spoken</span>
                    <h2 style={{ fontSize: 'clamp(2rem, 4.4vw, 3rem)', color: 'var(--gold-bright)', marginTop: 6 }}>
                      {HOUSE_DOSSIERS[result].name}
                    </h2>
                  </div>
                  <p style={{ maxWidth: 500, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.18rem', color: '#e6d9bb' }}>
                    {HOUSE_DOSSIERS[result].description}
                  </p>
                  <div style={{ width: 'min(420px, 100%)', display: 'flex', flexDirection: 'column', gap: 9 }}>
                    {(['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as PlayableHouse[]).map((h) => {
                      const pct = Math.round((scores[h] / totalScore) * 100);
                      return (
                        <div key={h} style={{ display: 'grid', gridTemplateColumns: '104px 1fr 44px', gap: 10, alignItems: 'center', fontSize: '0.88rem' }}>
                          <span style={{ textAlign: 'left', color: '#eee9de' }}>{HOUSE_META[h].name}</span>
                          <div style={{ height: 7, borderRadius: 2, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--gold-bright)' }} />
                          </div>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--gold-bright)' }}>{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
                    <button type="button" className="gold-btn" onClick={() => setHouse(result)}>
                      Apply {HOUSE_DOSSIERS[result].name} Theme
                    </button>
                    <button type="button" className="ghost-btn" onClick={() => { setStep(0); setScores({ gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 }); setResult(null); }}>
                      Retake Ceremony
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Live Acceptance Letter Preview & Generator */}
            <aside className="velvet-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eyebrow">◆ Official Acceptance Letter ◆</span>
              <input
                type="text"
                value={wizardName}
                onChange={(e) => setWizardName(e.target.value)}
                placeholder="Enter your name…"
                aria-label="Recipient name for Hogwarts Acceptance Letter"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 3,
                  border: '1px solid var(--gold-line)',
                  background: 'rgba(11,13,23,0.8)',
                  color: '#f8f2e4',
                  fontSize: '0.95rem',
                }}
              />
              {letterPreview && (
                <img
                  src={letterPreview}
                  alt="Preview of your personalized Hogwarts Acceptance Letter"
                  style={{ width: '100%', height: 'auto', borderRadius: 2, border: '1px solid rgba(201,162,75,0.45)', boxShadow: '0 16px 36px rgba(0,0,0,0.5)' }}
                />
              )}
              <button type="button" className="gold-btn" style={{ width: '100%' }} onClick={downloadLetter}>
                <Download size={14} /> Download High-Res PNG
              </button>
            </aside>
          </div>
        ) : (
          <div className="velvet-panel" style={{ maxWidth: 760, margin: '0 auto', padding: 38, textAlign: 'center' }}>
            {!patronus ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <span className="pill" style={{ alignSelf: 'center' }}>Memory {pStep + 1} / {PATRONUS_QUESTIONS.length}</span>
                <h2 style={{ fontSize: '1.52rem', color: '#cfe8ff' }}>{PATRONUS_QUESTIONS[pStep].prompt}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
                  {PATRONUS_QUESTIONS[pStep].options.map((o, i) => (
                    <button key={i} type="button" className="ghost-btn" style={{ padding: '14px 18px', textTransform: 'none', letterSpacing: 0, fontFamily: 'var(--font-body)', fontSize: '0.96rem' }} onClick={() => answerPatronus(o.element)}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
                <span className="pill" style={{ color: '#c4e7ff', borderColor: '#7dd3fc' }}>
                  <Sparkles size={12} /> Corporeal Patronus · {patronus.rarity}
                </span>
                <svg width="240" height="190" viewBox="0 0 100 100" style={{ filter: 'drop-shadow(0 0 20px #7dd3fc)' }}>
                  <polyline points={patronus.constellation.map((p) => p.join(',')).join(' ')} fill="none" stroke="#bce6ff" strokeWidth="1.6" opacity="0.88" />
                  {patronus.constellation.map(([cx, cy], idx) => <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#ffffff" />)}
                </svg>
                <h2 style={{ fontSize: '2.4rem', color: '#f8f2e4' }}>{patronus.name}</h2>
                <p style={{ maxWidth: 460, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.16rem', color: '#cfe8ff' }}>{patronus.meaning}</p>
                <button type="button" className="ghost-btn" onClick={() => { setPStep(0); setPElements({}); setPatronus(null); }}>
                  Conjure Another Memory
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <style>{`@media (max-width: 960px) { .sorting-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
