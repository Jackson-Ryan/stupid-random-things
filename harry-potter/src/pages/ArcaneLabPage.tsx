import React, { useMemo, useState } from 'react';
import { Droplet, Eye, Sparkles, Wand2 } from 'lucide-react';
import { SpellGesturePad } from '../components/SpellGesturePad';
import { PensieveFluidCanvas } from '../components/PensieveFluidCanvas';
import { MirrorOfErised } from '../components/MirrorOfErised';
import { VanishingCabinet } from '../components/VanishingCabinet';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

function matchHouseAura(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  if (r > g + 35 && r > b + 20) return 'Gryffindor Ember Aura';
  if (g > r + 20 && g > b) return 'Slytherin Emerald Aura';
  if (b > r + 20 && b >= g) return 'Ravenclaw Sapphire Aura';
  if (r > 150 && g > 130 && b < 110) return 'Hufflepuff Sunlit Aura';
  return 'Ancient Hogwarts Stardust Aura';
}

export const ArcaneLabPage: React.FC<{ isTwinPortal?: boolean }> = ({ isTwinPortal = false }) => {
  const { discoverSecret } = useWizard();
  const [cauldronColor, setCauldronColor] = useState('#d4af37');
  const [sampleMsg, setSampleMsg] = useState('Click “Cast Colovaria (EyeDropper)” to steal any pixel color from anywhere on your screen!');

  const capabilities = useMemo(() => {
    const win = window as unknown as Record<string, unknown>;
    const hasWebGL2 = (() => {
      try {
        return !!document.createElement('canvas').getContext('webgl2');
      } catch {
        return false;
      }
    })();
    return [
      { label: 'WebGL2', ok: hasWebGL2 },
      { label: 'WebGPU', ok: 'gpu' in navigator },
      { label: 'SpeechRecognition', ok: 'SpeechRecognition' in win || 'webkitSpeechRecognition' in win },
      { label: 'EyeDropper', ok: 'EyeDropper' in win },
      { label: 'BroadcastChannel', ok: 'BroadcastChannel' in win },
      { label: 'ViewTransitions', ok: 'startViewTransition' in document },
      { label: 'Vibration', ok: 'vibrate' in navigator },
    ];
  }, []);

  const castEyeDropper = async () => {
    const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!ED) {
      soundEngine.playSpell('colovaria');
      setSampleMsg('Your browser does not support native OS EyeDropper (Chromium/Chrome/Edge does) — pick any hue with the swatch below!');
      return;
    }
    try {
      const res = await new ED().open();
      setCauldronColor(res.sRGBHex);
      soundEngine.playSpell('colovaria');
      setSampleMsg(`Captured ${res.sRGBHex.toUpperCase()} — ${matchHouseAura(res.sRGBHex)}!`);
      discoverSecret('colovaria-eyedropper', 'Stole a Color with EyeDropper!', 20);
    } catch {
      setSampleMsg('EyeDropper cancelled — cauldron awaits another color.');
    }
  };

  if (isTwinPortal) {
    return (
      <div style={{ minHeight: '100vh', padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <h1 className="display-title" style={{ fontSize: '1.6rem', textAlign: 'center', marginBottom: 16 }}>
          Vanishing Cabinet — Twin Link
        </h1>
        <VanishingCabinet isTwin />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div className="section-header" style={{ paddingBottom: 8 }}>
          <h1 className="display-title">Arcane Web-Tech Lab</h1>
          <p>
            Real, surprising browser superpowers disguised as Hogwarts enchantments — no plugins, no backend, 100% live in your browser.
          </p>
        </div>

        {/* Browser Capability Inspector */}
        <section className="ornate-card" style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.78rem', color: 'var(--accent-bright)', marginRight: 8 }}>
            <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
            Detected Browser Magic:
          </span>
          {capabilities.map((c) => (
            <span
              key={c.label}
              className="pill"
              style={{
                borderColor: c.ok ? '#42b883' : 'rgba(255,255,255,0.14)',
                color: c.ok ? '#8ef0c0' : '#8a8298',
                background: c.ok ? 'rgba(66,184,131,0.14)' : 'rgba(255,255,255,0.03)',
              }}
            >
              {c.ok ? '●' : '○'} {c.label}
            </span>
          ))}
        </section>

        {/* Experiment 1: Voice & Gesture Spells */}
        <section className="ornate-card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 14 }}>
            <span className="pill" style={{ marginBottom: 6 }}>Web Speech API + Pointer Gestures</span>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--accent-bright)' }}>
              <Wand2 size={18} style={{ verticalAlign: -3, marginRight: 8 }} />
              1. Voice &amp; Gesture Spellcasting
            </h2>
          </div>
          <SpellGesturePad />
        </section>

        {/* Experiment 2: The Pensieve WebGL2 Fluid */}
        <section className="ornate-card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 14 }}>
            <span className="pill" style={{ marginBottom: 6 }}>WebGL2 Custom GLSL Fragment Shader</span>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--accent-bright)' }}>2. The Pensieve — Swirling Memories</h2>
          </div>
          <PensieveFluidCanvas />
        </section>

        {/* Experiment 3: Mirror of Erised */}
        <section className="ornate-card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 14, textAlign: 'center' }}>
            <span className="pill" style={{ marginBottom: 6 }}>WebRTC getUserMedia + Optical-Flow Tracking</span>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--accent-bright)' }}>
              <Eye size={18} style={{ verticalAlign: -3, marginRight: 8 }} />
              3. The Mirror of Erised
            </h2>
          </div>
          <MirrorOfErised />
        </section>

        {/* Experiment 4: Colovaria Color-Stealing Cauldron */}
        <section className="ornate-card" style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="pill" style={{ alignSelf: 'flex-start' }}>Chromium Native EyeDropper API</span>
              <h2 style={{ fontSize: '1.45rem', color: 'var(--accent-bright)' }}>
                <Droplet size={18} style={{ verticalAlign: -3, marginRight: 8 }} />
                4. Colovaria Color-Stealing Cauldron
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{sampleMsg}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <button type="button" className="gold-btn" onClick={() => void castEyeDropper()}>
                  <Droplet size={14} /> Cast Colovaria (EyeDropper)
                </button>
                <label className="ghost-btn" style={{ cursor: 'pointer' }}>
                  Manual Hue
                  <input
                    type="color"
                    value={cauldronColor}
                    onChange={(e) => {
                      setCauldronColor(e.target.value);
                      setSampleMsg(`Brewing ${e.target.value.toUpperCase()} — ${matchHouseAura(e.target.value)}!`);
                      soundEngine.playSpell('colovaria');
                    }}
                    style={{ width: 22, height: 22, border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                </label>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', color: cauldronColor }}>
                Hex: {cauldronColor.toUpperCase()} · {matchHouseAura(cauldronColor)}
              </span>
            </div>

            <div style={{ display: 'grid', placeItems: 'center' }}>
              <div
                style={{
                  width: 190,
                  height: 150,
                  borderRadius: '18px 18px 82px 82px',
                  background: `radial-gradient(circle at 50% 18%, ${cauldronColor}, #110e15 72%)`,
                  border: `3px solid ${cauldronColor}`,
                  boxShadow: `0 0 42px ${cauldronColor}66, inset 0 18px 28px ${cauldronColor}88`,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    top: -10,
                    height: 22,
                    borderRadius: '50%',
                    background: cauldronColor,
                    filter: 'brightness(1.2)',
                    boxShadow: `0 0 24px ${cauldronColor}`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Experiment 5: Vanishing Cabinet Multi-Window Portal */}
        <section className="ornate-card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--accent-bright)' }}>5. The Vanishing Cabinet Portal</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Open two browser windows side-by-side and send a Golden Snitch literally across window boundaries using real-time monitor coordinates!
            </p>
          </div>
          <VanishingCabinet />
        </section>
      </div>
    </div>
  );
};
