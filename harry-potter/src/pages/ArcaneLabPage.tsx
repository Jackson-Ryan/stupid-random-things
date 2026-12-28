import React, { useMemo, useState } from 'react';
import { Droplet, Eye, Sparkles, Wand2 } from 'lucide-react';
import { SpellGesturePad } from '../components/SpellGesturePad';
import { PensieveFluidCanvas } from '../components/PensieveFluidCanvas';
import { MirrorOfErised } from '../components/MirrorOfErised';
import { VanishingCabinet } from '../components/VanishingCabinet';
import { soundEngine } from '../audio/soundEngine';
import { useWizard } from '../context/WizardContext';

const BASE = import.meta.env.BASE_URL;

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
  const [cauldronColor, setCauldronColor] = useState('#c9a24b');
  const [sampleMsg, setSampleMsg] = useState('Click “Cast Colovaria (EyeDropper)” to sample any pixel from anywhere on your screen!');

  const capabilities = useMemo(() => {
    const win = window as unknown as Record<string, unknown>;
    const hasWebGL2 = (() => {
      try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
    })();
    return [
      { label: 'WebGL2', ok: hasWebGL2 },
      { label: 'WebGPU', ok: 'gpu' in navigator },
      { label: 'SpeechRecognition', ok: 'SpeechRecognition' in win || 'webkitSpeechRecognition' in win },
      { label: 'EyeDropper', ok: 'EyeDropper' in win },
      { label: 'BroadcastChannel', ok: 'BroadcastChannel' in win },
      { label: 'ViewTransitions', ok: 'startViewTransition' in document },
    ];
  }, []);

  const castEyeDropper = async () => {
    const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!ED) {
      soundEngine.playSpell('colovaria');
      setSampleMsg('Native OS EyeDropper requires Chromium/Chrome/Edge — pick any hue with the swatch below!');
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
        <h1 style={{ fontSize: '1.6rem', textAlign: 'center', marginBottom: 16, color: '#f8f2e4' }}>
          Vanishing Cabinet — Twin Link
        </h1>
        <VanishingCabinet isTwin />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <section className="wing-banner" style={{ marginBottom: 32, padding: '48px 0 36px' }}>
        <img src={`${BASE}images/wing-arcane-lab.webp`} alt="" className="wing-banner-img" />
        <div className="wing-banner-scrim" />
        <div className="container wing-banner-content">
          <span className="eyebrow">◆ The Room of Requirement · 7th Floor ◆</span>
          <h1>Arcane Web-Tech Lab</h1>
          <p>Five surprising modern browser APIs disguised as Hogwarts enchantments — running 100% locally in your browser with zero plugins or backend.</p>
        </div>
      </section>

      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <section className="velvet-panel" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <span className="eyebrow" style={{ marginRight: 6 }}><Sparkles size={12} /> Browser APIs:</span>
          {capabilities.map((c) => (
            <span
              key={c.label}
              className="pill"
              style={{
                borderColor: c.ok ? '#4dd096' : 'rgba(255,255,255,0.16)',
                color: c.ok ? '#9df5cc' : '#a09eb2',
              }}
            >
              {c.ok ? '●' : '○'} {c.label}
            </span>
          ))}
        </section>

        <section className="velvet-panel" style={{ padding: 28 }}>
          <span className="eyebrow">I · Web Speech API + Pointer Gestures</span>
          <h2 style={{ fontSize: '1.5rem', color: '#f8f2e4', margin: '6px 0 16px' }}>
            <Wand2 size={18} style={{ verticalAlign: -3, marginRight: 8, color: 'var(--gold-bright)' }} />
            Voice &amp; Gesture Spellcasting
          </h2>
          <SpellGesturePad />
        </section>

        <section className="velvet-panel" style={{ padding: 28 }}>
          <span className="eyebrow">II · WebGL2 GLSL Domain-Warp Shader</span>
          <h2 style={{ fontSize: '1.5rem', color: '#f8f2e4', margin: '6px 0 16px' }}>The Pensieve — Swirling Memories</h2>
          <PensieveFluidCanvas />
        </section>

        <section className="velvet-panel" style={{ padding: 28 }}>
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <span className="eyebrow">III · WebRTC Camera &amp; Optical Flow</span>
            <h2 style={{ fontSize: '1.5rem', color: '#f8f2e4', marginTop: 6 }}>
              <Eye size={18} style={{ verticalAlign: -3, marginRight: 8, color: 'var(--gold-bright)' }} />
              The Mirror of Erised
            </h2>
          </div>
          <MirrorOfErised />
        </section>

        <section className="velvet-panel" style={{ padding: 28 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 26, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eyebrow">IV · Native EyeDropper API</span>
              <h2 style={{ fontSize: '1.5rem', color: '#f8f2e4' }}>
                <Droplet size={18} style={{ verticalAlign: -3, marginRight: 8, color: 'var(--gold-bright)' }} />
                Colovaria Color-Stealing Cauldron
              </h2>
              <p style={{ color: 'var(--text-soft)', fontSize: '0.96rem' }}>{sampleMsg}</p>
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
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', color: 'var(--gold-bright)' }}>
                Hex: {cauldronColor.toUpperCase()} · {matchHouseAura(cauldronColor)}
              </span>
            </div>

            <div style={{ display: 'grid', placeItems: 'center' }}>
              <div
                style={{
                  width: 210,
                  height: 158,
                  borderRadius: '18px 18px 86px 86px',
                  background: `radial-gradient(circle at 50% 18%, ${cauldronColor}, #0d0f18 74%)`,
                  border: `2px solid ${cauldronColor}`,
                  boxShadow: `0 0 46px ${cauldronColor}66, inset 0 18px 28px ${cauldronColor}88`,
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
                    filter: 'brightness(1.18)',
                    boxShadow: `0 0 24px ${cauldronColor}`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="velvet-panel" style={{ padding: 28 }}>
          <span className="eyebrow">V · BroadcastChannel + screenX/screenY</span>
          <h2 style={{ fontSize: '1.5rem', color: '#f8f2e4', margin: '6px 0 8px' }}>The Vanishing Cabinet Portal</h2>
          <p style={{ color: 'var(--text-soft)', fontSize: '0.94rem', marginBottom: 16 }}>
            Open two browser windows side-by-side and launch a Golden Snitch or Owl Post across physical window boundaries.
          </p>
          <VanishingCabinet />
        </section>
      </div>
    </div>
  );
};
