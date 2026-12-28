import React, { useEffect, useState } from 'react';
import { Music, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface Props {
  visible: boolean;
  onDismiss: () => void;
}

export const SoundPrompt: React.FC<Props> = ({ visible, onDismiss }) => {
  const [playing, setPlaying] = useState(soundEngine.getState().isPlaying);

  useEffect(() => {
    return soundEngine.subscribe(() => {
      const st = soundEngine.getState();
      setPlaying(st.isPlaying);
      if (st.isPlaying) onDismiss();
    });
  }, [onDismiss]);

  if (!visible || playing) return null;

  return (
    <aside className="sound-prompt" aria-label="Soundtrack prompt">
      <Music size={16} style={{ color: 'var(--gold-bright)', flexShrink: 0 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0, flex: 1 }}>
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.72rem', letterSpacing: '0.09em', color: 'var(--gold-bright)', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Awaken the Orchestra
        </span>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-soft)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Hedwig&apos;s Theme &amp; chimes
        </span>
      </div>
      <button
        type="button"
        className="gold-btn"
        style={{ padding: '7px 14px', fontSize: '0.68rem', flexShrink: 0 }}
        onClick={() => {
          soundEngine.playSpell('lumos');
          void soundEngine.playMusic();
          onDismiss();
        }}
      >
        Listen
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss audio prompt"
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          padding: 2,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
      >
        <X size={15} />
      </button>
    </aside>
  );
};
