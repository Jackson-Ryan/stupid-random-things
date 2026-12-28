import React, { useState } from 'react';
import { Clock, Newspaper, X } from 'lucide-react';
import { PROPHET_ARTICLES, ProphetArticle, TIMELINE_EVENTS, TimelineEra } from '../data/prophetAndTimeline';
import { MovingPhoto } from '../components/MovingPhoto';
import { soundEngine } from '../audio/soundEngine';

const ERAS: TimelineEra[] = ['All', 'Founders & Early', 'Grindelwald & First War', 'Hogwarts Years (1991–1998)', 'Aftermath'];

export const ProphetTimelinePage: React.FC = () => {
  const [tab, setTab] = useState<'prophet' | 'timeline'>('prophet');
  const [era, setEra] = useState<TimelineEra>('All');
  const [reading, setReading] = useState<ProphetArticle | null>(null);

  const events = TIMELINE_EVENTS.filter((e) => era === 'All' || e.era === era);

  return (
    <div className="page-shell">
      <div className="container">
        <div className="section-header" style={{ paddingBottom: 14 }}>
          <h1 className="display-title">Daily Prophet &amp; Timeline</h1>
          <p>Broadsheets printed with genuinely moving enchanted photographs, alongside a complete wizarding chronicle from 990 AD to “Nineteen Years Later”.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" className={`ghost-btn ${tab === 'prophet' ? 'active' : ''}`} onClick={() => setTab('prophet')}>
              <Newspaper size={14} /> The Daily Prophet
            </button>
            <button type="button" className={`ghost-btn ${tab === 'timeline' ? 'active' : ''}`} onClick={() => setTab('timeline')}>
              <Clock size={14} /> Wizarding Timeline
            </button>
          </div>
        </div>

        {tab === 'prophet' ? (
          <div className="parchment-surface" style={{ borderRadius: 18, padding: '28px 26px', color: '#24180c' }}>
            <header style={{ textAlign: 'center', borderBottom: '3px double #473019', paddingBottom: 14, marginBottom: 24 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#614222' }}>
                The Wizard World&apos;s Beguiling Broadsheet · 5 Knuts
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.6rem)', color: '#1d1208', margin: '4px 0' }}>
                THE DAILY PROPHET
              </h2>
              <div style={{ fontFamily: 'var(--font-fell)', fontStyle: 'italic', fontSize: '0.96rem', color: '#53371b' }}>
                All Moving Photographs Live &amp; Unretouched · Owl Post Delivery
              </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 24 }}>
              {PROPHET_ARTICLES.map((art) => (
                <article
                  key={art.id}
                  style={{
                    borderBottom: '1px solid rgba(71,48,25,0.35)',
                    paddingBottom: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setReading(art);
                    soundEngine.playParchment();
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, textTransform: 'uppercase', color: '#6b4722' }}>
                    {art.date} · {art.edition}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: art.featured ? '1.52rem' : '1.26rem', color: '#1b1107', lineHeight: 1.16 }}>
                    {art.headline}
                  </h3>
                  <MovingPhoto scene={art.scene} width={480} height={290} />
                  <p style={{ margin: 0, fontSize: '0.78rem', fontStyle: 'italic', color: '#5e4021' }}>{art.photoCaption}</p>
                  <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.5 }}>{art.excerpt}</p>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.74rem', fontWeight: 700, color: '#7e1e26', textTransform: 'uppercase' }}>
                    Read Full Dispatch →
                  </span>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ERAS.map((e) => (
                <button key={e} type="button" className={`ghost-btn ${era === e ? 'active' : ''}`} onClick={() => setEra(e)}>
                  {e}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', paddingLeft: 26, borderLeft: '2px solid var(--border-gold)', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {events.map((ev, i) => (
                <div key={i} className="ornate-card" style={{ padding: 18, position: 'relative', borderColor: ev.highlight ? 'var(--accent)' : undefined }}>
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: -35,
                      top: 22,
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: ev.highlight ? 'var(--accent-bright)' : 'var(--accent)',
                      boxShadow: ev.highlight ? '0 0 14px var(--accent)' : 'none',
                      border: '2px solid var(--bg-deep)',
                    }}
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                    <span className="pill">{ev.year}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ev.era}</span>
                  </div>
                  <h3 style={{ fontSize: '1.14rem', color: 'var(--accent-bright)' }}>{ev.title}</h3>
                  <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.96rem' }}>{ev.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {reading && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 85, background: 'rgba(0,0,0,0.78)', display: 'grid', placeItems: 'center', padding: 20 }} onClick={() => setReading(null)}>
            <div className="parchment-surface" style={{ maxWidth: 640, width: '100%', padding: 30, borderRadius: 14, color: '#24180c', position: 'relative', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <button type="button" className="audio-icon-btn" style={{ position: 'absolute', top: 14, right: 14, color: '#24180c', borderColor: '#6f4e28' }} onClick={() => setReading(null)} aria-label="Close article">
                <X size={16} />
              </button>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', color: '#6b4722' }}>
                {reading.date} · By {reading.reporter}
              </div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', color: '#1b1107', margin: '6px 0' }}>{reading.headline}</h2>
              <p style={{ fontStyle: 'italic', marginTop: 0, color: '#5c3f21' }}>{reading.subhead}</p>
              <MovingPhoto scene={reading.scene} width={540} height={310} />
              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12, fontSize: '1.05rem', lineHeight: 1.65 }}>
                {reading.body.map((p, idx) => <p key={idx} style={{ margin: 0 }}>{p}</p>)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
