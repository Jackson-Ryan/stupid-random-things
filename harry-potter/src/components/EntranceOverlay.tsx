import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface Props {
  onEnter: () => void;
}

export const EntranceOverlay: React.FC<Props> = ({ onEnter }) => {
  const [closing, setClosing] = useState(false);

  const handleEnter = (withMusic: boolean) => {
    soundEngine.playSpell('lumos');
    if (withMusic) {
      void soundEngine.playMusic();
    }
    setClosing(true);
    window.setTimeout(() => {
      onEnter();
    }, 680);
  };

  return (
    <div className={`entrance-overlay ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label="Enter Hogwarts">
      <svg className="entrance-crest" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff6cf" />
            <stop offset="50%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8d6719" />
          </linearGradient>
        </defs>
        <path
          d="M60 8L102 24V58C102 84 82 103 60 112C38 103 18 84 18 58V24L60 8Z"
          fill="#15101b"
          stroke="url(#crestGold)"
          strokeWidth="3.5"
        />
        <path d="M60 14V106M23 56H97" stroke="url(#crestGold)" strokeWidth="2" opacity="0.6" />
        <path d="M40 36L52 48M80 36L68 48" stroke="#fff2b5" strokeWidth="1.5" opacity="0.5" />
        <circle cx="60" cy="56" r="17" fill="#1d1626" stroke="url(#crestGold)" strokeWidth="2.4" />
        <path d="M64 41L51 58H61L57 73L71 54H60L64 41Z" fill="url(#crestGold)" />
        <circle cx="40" cy="37" r="4" fill="#b42336" />
        <circle cx="80" cy="37" r="4" fill="#2e9b6f" />
        <circle cx="40" cy="76" r="4" fill="#4f95f2" />
        <circle cx="80" cy="76" r="4" fill="#eab308" />
      </svg>

      <h1 className="display-title" style={{ fontSize: 'clamp(2.1rem, 5.2vw, 3.8rem)', lineHeight: 1.1 }}>
        The Hogwarts Codex
      </h1>
      <p className="entrance-quote">
        “It does not do to dwell on dreams and forget to live… though a little enchanted music and thirty-four inches of holly certainly help.”
      </p>

      <button
        type="button"
        className="gold-btn"
        style={{ padding: '14px 32px', fontSize: '0.96rem', animation: 'pulseGlow 2.8s ease-in-out infinite' }}
        onClick={() => handleEnter(true)}
      >
        ⚡ Enter Hogwarts — Lumos!
      </button>

      <button
        type="button"
        style={{
          marginTop: 18,
          background: 'none',
          border: 'none',
          color: '#9c8f77',
          fontFamily: 'var(--font-heading)',
          fontSize: '0.74rem',
          letterSpacing: '0.09em',
          textTransform: 'uppercase',
          textDecoration: 'underline',
          textUnderlineOffset: 4,
        }}
        onClick={() => handleEnter(false)}
      >
        Enter silently (mute background music)
      </button>

      <p style={{ marginTop: 28, fontSize: '0.82rem', color: '#786e5d', fontFamily: 'var(--font-mono)' }}>
        Includes orchestral Hedwig&apos;s Theme, magical click chimes, 3D wands &amp; Marauder&apos;s Map
      </p>
    </div>
  );
};
