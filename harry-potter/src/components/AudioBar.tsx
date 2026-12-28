import React, { useEffect, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { MUSIC_TRACKS, MusicTrackId, soundEngine } from '../audio/soundEngine';

export const AudioBar: React.FC = () => {
  const [state, setState] = useState(soundEngine.getState());

  useEffect(() => {
    return soundEngine.subscribe(() => setState(soundEngine.getState()));
  }, []);

  return (
    <aside className="audio-bar" aria-label="Enchanted Gramophone Audio Controls">
      <button
        type="button"
        className="audio-icon-btn"
        onClick={() => soundEngine.toggleMusic()}
        title={state.isPlaying ? 'Pause orchestral music' : 'Play orchestral music'}
        aria-label={state.isPlaying ? 'Pause music' : 'Play music'}
      >
        {state.isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: 1 }} />}
      </button>

      <div className={`eq-bars ${state.isPlaying ? 'playing' : ''}`} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <Music size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
      <select
        className="audio-select"
        aria-label="Select background music track"
        value={state.trackId}
        onChange={(e) => void soundEngine.setTrack(e.target.value as MusicTrackId)}
      >
        {MUSIC_TRACKS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <input
        type="range"
        min={0}
        max={1}
        step={0.02}
        value={state.musicVolume}
        onChange={(e) => soundEngine.setVolume(parseFloat(e.target.value))}
        className="audio-vol"
        aria-label="Music volume"
      />

      <button
        type="button"
        className="audio-icon-btn"
        onClick={() => soundEngine.toggleSfx()}
        title={state.sfxEnabled ? 'Mute magical click SFX' : 'Enable magical click SFX'}
        aria-label="Toggle sound effects"
        style={{ opacity: state.sfxEnabled ? 1 : 0.45 }}
      >
        {state.sfxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
      </button>
    </aside>
  );
};
