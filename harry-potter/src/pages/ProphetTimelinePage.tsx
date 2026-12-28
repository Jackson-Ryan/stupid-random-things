import React, { useState } from 'react';
import { Clock, Newspaper, X } from 'lucide-react';
import { PROPHET_ARTICLES, ProphetArticle, TIMELINE_EVENTS, TimelineEra } from '../data/prophetAndTimeline';
import { MovingPhoto } from '../components/MovingPhoto';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL;
const ERAS: TimelineEra[] = ['All', 'Founders & Early', 'Grindelwald & First War', 'Hogwarts Years (1991–1998)', 'Aftermath'];

export const ProphetTimelinePage: React.FC = () => {
  const [tab, setTab] = useState<'prophet' | 'timeline'>('prophet');
  const [era, setEra] = useState<TimelineEra>('All');
  const [reading, setReading] = useState<ProphetArticle | null>(null);

  const lead = PROPHET_ARTICLES[0];
  const rest = PROPHET_ARTICLES.slice(1);
  const events = TIMELINE_EVENTS.filter((e) => era === 'All' || e.era === era);

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 28, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/wing-prophet.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content">
          <span className="eyebrow">◆ Ministry Press · Est. 1743 ◆</span>
          <h1>Daily Prophet &amp; Timeline</h1>
          <p>Authentic aged-newsprint broadsheets printed with living sepia photographs, alongside every pivotal date in wizarding history from 990 AD to 2017.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <button type="button" className={`ghost-btn ${tab === 'prophet' ? 'active' : ''}`} onClick={() => setTab('prophet')}>
              <Newspaper size={14} /> The Daily Prophet
            </button>
            <button type="button" className={`ghost-btn ${tab === 'timeline' ? 'active' : ''}`} onClick={() => setTab('timeline')}>
              <Clock size={14} /> Wizarding Timeline
            </button>
          </div>
        </div>
      </section>

      <div className="container">
        {tab === 'prophet' ? (
          <div className="parchment-surface" style={{ borderRadius: 4, padding: 'clamp(22px, 4vw, 44px)', color: '#21150b' }}>
            {/* Masthead */}
            <header style={{ textAlign: 'center', borderTop: '3px solid #2b190b', borderBottom: '4px double #2b190b', padding: '18px 0', marginBottom: 30 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#5c3f21', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
                <span>Price: 5 Knuts</span>
                <span>The Wizard World&apos;s Beguiling Broadsheet</span>
                <span>Owl Post Edition</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5.5vw, 4rem)', color: '#1b1007', letterSpacing: '0.07em', lineHeight: 1.05 }}>
                THE DAILY PROPHET
              </h2>
            </header>

            {/* Lead Story (2-Column Editorial Spread) */}
            <article
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.18fr) minmax(0, 1fr)',
                gap: 28,
                paddingBottom: 28,
                marginBottom: 28,
                borderBottom: '2px solid rgba(46, 28, 12, 0.35)',
                cursor: 'pointer',
              }}
              className="prophet-lead-grid"
              onClick={() => { setReading(lead); soundEngine.playParchment(); }}
            >
              <div>
                <MovingPhoto scene={lead.scene} />
                <p style={{ marginTop: 8, fontSize: '0.8rem', fontStyle: 'italic', color: '#593b1d' }}>{lead.photoCaption}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#702028', fontWeight: 600 }}>
                  {lead.date} · {lead.edition}
                </span>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.65rem, 3vw, 2.3rem)', color: '#170d05', lineHeight: 1.12 }}>
                  {lead.headline}
                </h3>
                <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.16rem', color: '#4c3218' }}>{lead.subhead}</p>
                <div className="prophet-columns" style={{ fontSize: '0.94rem', lineHeight: 1.62, color: '#2b1b0d' }}>
                  <p className="prophet-dropcap">{lead.body[0]}</p>
                  <p style={{ marginTop: 10 }}>{lead.body[1]}</p>
                </div>
                <span style={{ marginTop: 'auto', fontFamily: 'var(--font-heading)', fontSize: '0.74rem', fontWeight: 700, color: '#6b1a22', letterSpacing: '0.1em' }}>
                  READ FULL DISPATCH BY {lead.reporter.toUpperCase()} →
                </span>
              </div>
            </article>

            {/* Remaining 5 Stories (Clean Balanced Grid) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 26 }}>
              {rest.map((art) => (
                <article
                  key={art.id}
                  style={{
                    borderBottom: '1px solid rgba(54, 34, 16, 0.28)',
                    paddingBottom: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    cursor: 'pointer',
                  }}
                  onClick={() => { setReading(art); soundEngine.playParchment(); }}
                >
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, textTransform: 'uppercase', color: '#6b4722' }}>
                    {art.date} · {art.reporter}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.22rem', color: '#1b1007', lineHeight: 1.2 }}>
                    {art.headline}
                  </h3>
                  <MovingPhoto scene={art.scene} />
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.55, color: '#2c1c0e' }}>{art.excerpt}</p>
                  <span style={{ marginTop: 'auto', fontFamily: 'var(--font-heading)', fontSize: '0.7rem', fontWeight: 700, color: '#6b1a22', letterSpacing: '0.09em' }}>
                    READ DISPATCH →
                  </span>
                </article>
              ))}
              {/* 6th Balanced Editorial Noticeboard Slot */}
              <aside
                style={{
                  border: '2px double rgba(54, 34, 16, 0.52)',
                  padding: '20px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                  background: 'rgba(232, 214, 174, 0.35)',
                }}
              >
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, textTransform: 'uppercase', color: '#6b1a22', letterSpacing: '0.1em' }}>
                    Ministry Advisories &amp; Notices
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.22rem', color: '#1b1007', marginTop: 6 }}>
                    Diagon Alley Bulletin
                  </h3>
                  <ul style={{ margin: '12px 0 0', paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.65, color: '#2b1b0d' }}>
                    <li><strong>Floo Network:</strong> Chimney maintenance at 12:00 a.m. across Wiltshire.</li>
                    <li><strong>Quidditch Table:</strong> Holyhead Harpies lead by 140 points.</li>
                    <li><strong>Weasleys&apos; Wheezes:</strong> Fresh Skiving Snackboxes restocked at No. 93.</li>
                    <li><strong>Weather:</strong> Heavy mist over Hogwarts; expect clear starry skies after midnight.</li>
                  </ul>
                </div>
                <div style={{ borderTop: '1px solid rgba(54,34,16,0.3)', paddingTop: 10, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '0.94rem', color: '#53371b', textAlign: 'center' }}>
                  “Owl subscriptions: 5 Knuts daily · 2 Sickles monthly”
                </div>
              </aside>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ERAS.map((e) => (
                <button key={e} type="button" className={`ghost-btn ${era === e ? 'active' : ''}`} onClick={() => setEra(e)}>
                  {e}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', paddingLeft: 28, borderLeft: '1px solid var(--gold-line-strong)', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {events.map((ev, i) => (
                <div key={i} className="velvet-panel" style={{ padding: '20px 24px', position: 'relative', borderColor: ev.highlight ? 'var(--gold-bright)' : undefined }}>
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: -34,
                      top: 24,
                      width: 11,
                      height: 11,
                      transform: 'rotate(45deg)',
                      background: ev.highlight ? 'var(--gold-bright)' : '#232842',
                      border: '1px solid var(--gold-bright)',
                    }}
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                    <span className="pill">{ev.year}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: '0.06em' }}>{ev.era}</span>
                  </div>
                  <h3 style={{ fontSize: '1.16rem', color: '#f8f2e4' }}>{ev.title}</h3>
                  <p style={{ marginTop: 6, color: 'var(--text-soft)', fontSize: '0.94rem' }}>{ev.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {reading && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(5,7,14,0.82)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', padding: 20 }} onClick={() => setReading(null)}>
            <div className="parchment-surface" style={{ maxWidth: 680, width: '100%', padding: 34, borderRadius: 4, color: '#21150b', position: 'relative', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <button type="button" className="audio-icon-btn" style={{ position: 'absolute', top: 14, right: 14, color: '#21150b', borderColor: '#6f4e28', background: 'rgba(255,255,255,0.4)' }} onClick={() => setReading(null)} aria-label="Close article">
                <X size={16} />
              </button>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', color: '#6b1a22', fontWeight: 600 }}>
                {reading.date} · By {reading.reporter}
              </div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.85rem', color: '#170d05', marginTop: 6 }}>{reading.headline}</h2>
              <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.12rem', margin: '6px 0 16px', color: '#4f3318' }}>{reading.subhead}</p>
              <MovingPhoto scene={reading.scene} />
              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12, fontSize: '1rem', lineHeight: 1.7 }}>
                {reading.body.map((p, idx) => <p key={idx} className={idx === 0 ? 'prophet-dropcap' : undefined}>{p}</p>)}
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`@media (max-width: 900px) { .prophet-lead-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};
