import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export const MirrorOfErised: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const motionRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [mode, setMode] = useState<'idle' | 'camera' | 'demo'>('idle');
  const [error, setError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera API unavailable in this browser. Launching Enchanted Demo Mode instead.');
      setMode('demo');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      soundEngine.playSpell('lumos');
      setMode('camera');
    } catch (e) {
      setError(`Camera permission declined or unavailable (${(e as Error).message}). Try Enchanted Demo Mode!`);
      setMode('demo');
    }
  };

  useEffect(() => {
    if (mode === 'idle') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionCanvas = motionRef.current ?? document.createElement('canvas');
    motionCanvas.width = 96;
    motionCanvas.height = 72;
    const mctx = motionCanvas.getContext('2d', { willReadFrequently: true });
    let prevFrame: Uint8ClampedArray | null = null;

    const sparks: Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; hue: number }> = [];
    const spawn = (x: number, y: number, n = 2) => {
      for (let i = 0; i < n; i++) {
        sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -Math.random() * 2.0 - 0.4,
          life: 0,
          maxLife: 28 + Math.random() * 24,
          hue: 38 + Math.random() * 26,
        });
      }
      if (sparks.length > 260) sparks.splice(0, sparks.length - 260);
    };

    const onPtr = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / Math.max(1, r.width)) * canvas.width;
      const py = ((e.clientY - r.top) / Math.max(1, r.height)) * canvas.height;
      spawn(px, py, 5);
    };
    canvas.addEventListener('pointermove', onPtr);

    let raf = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      if (mode === 'camera' && videoRef.current && videoRef.current.readyState >= 2) {
        // Mirrored golden ethereal shader pass via canvas compositing
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.filter = 'sepia(0.55) contrast(1.16) brightness(0.95) saturate(1.15)';
        ctx.drawImage(videoRef.current, 0, 0, w, h);
        ctx.restore();
        ctx.filter = 'none';

        // Real-time optical-flow / frame-diff motion detection for air-wand spark painting!
        if (mctx) {
          mctx.save();
          mctx.translate(motionCanvas.width, 0);
          mctx.scale(-1, 1);
          mctx.drawImage(videoRef.current, 0, 0, motionCanvas.width, motionCanvas.height);
          mctx.restore();
          const img = mctx.getImageData(0, 0, motionCanvas.width, motionCanvas.height).data;
          if (prevFrame) {
            for (let y = 0; y < motionCanvas.height; y += 3) {
              for (let x = 0; x < motionCanvas.width; x += 3) {
                const i = (y * motionCanvas.width + x) * 4;
                const diff =
                  Math.abs(img[i] - prevFrame[i]) +
                  Math.abs(img[i + 1] - prevFrame[i + 1]) +
                  Math.abs(img[i + 2] - prevFrame[i + 2]);
                if (diff > 108) {
                  spawn((x / motionCanvas.width) * w, (y / motionCanvas.height) * h, 1);
                }
              }
            }
          }
          prevFrame = new Uint8ClampedArray(img);
        }
      } else {
        // Atmospheric starry Enchanted Mirror demo mode
        const grad = ctx.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.5, w * 0.65);
        grad.addColorStop(0, '#3a2b18');
        grad.addColorStop(0.5, '#19141d');
        grad.addColorStop(1, '#09070e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Gently swirling golden aurora rings
        for (let r = 0; r < 5; r++) {
          ctx.strokeStyle = `rgba(244, 212, 117, ${0.09 + r * 0.02})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(
            w / 2 + Math.sin(t * 0.6 + r) * 28,
            h / 2 + Math.cos(t * 0.5 + r) * 18,
            90 + r * 36 + Math.sin(t + r) * 10,
            135 + r * 32,
            Math.sin(t * 0.3 + r) * 0.2,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
        // Ambient phantom wand orbits
        spawn(
          w / 2 + Math.sin(t * 1.3) * 140,
          h / 2 + Math.sin(t * 2.6) * 65,
          1
        );
        ctx.fillStyle = 'rgba(255, 240, 195, 0.85)';
        ctx.font = 'italic 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('Wave your cursor to paint your heart’s desire', w / 2, h * 0.52);
      }

      // Render glowing wand sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        const a = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.fillStyle = `hsla(${s.hue}, 96%, 72%, ${a})`;
        ctx.shadowColor = `hsla(${s.hue}, 100%, 65%, ${a})`;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4.5 * a + 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Golden vignette mist
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.22, w / 2, h / 2, w * 0.58);
      vig.addColorStop(0, 'rgba(255, 224, 130, 0.04)');
      vig.addColorStop(1, 'rgba(18, 12, 8, 0.66)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onPtr);
    };
  }, [mode]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div
        style={{
          width: 'min(640px, 100%)',
          padding: '20px 22px 24px',
          borderRadius: '26px 26px 14px 14px',
          background: 'linear-gradient(145deg, #4b3818, #241a0d 45%, #3d2d14)',
          border: '3px solid #d4af37',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6), inset 0 0 28px rgba(244,212,117,0.22)',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            margin: '0 0 12px',
            fontFamily: 'var(--font-heading)',
            fontSize: '0.78rem',
            letterSpacing: '0.14em',
            color: '#f7df94',
          }}
        >
          Erised stra ehru oyt ube cafru oyt on wohsi
        </p>

        <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: '#0c090e', aspectRatio: '4 / 3', border: '2px solid rgba(212,175,55,0.5)' }}>
          <video ref={videoRef} playsInline muted style={{ display: 'none' }} />
          <canvas ref={motionRef} style={{ display: 'none' }} />
          {mode === 'idle' ? (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}>
              <Sparkles size={40} style={{ color: 'var(--accent-bright)' }} />
              <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: 380 }}>
                Use your webcam with real-time motion tracking to wave glowing sparks in midair — or enter Enchanted Demo Mode with zero camera access.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                <button type="button" className="gold-btn" onClick={() => void startCamera()}>
                  <Camera size={15} /> Gaze Into Mirror (Camera)
                </button>
                <button type="button" className="ghost-btn" onClick={() => { setMode('demo'); soundEngine.playSpell('lumos'); }}>
                  <Sparkles size={15} /> Enchanted Demo Mode
                </button>
              </div>
            </div>
          ) : (
            <canvas ref={canvasRef} width={640} height={480} style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }} />
          )}
        </div>

        {mode !== 'idle' && (
          <div style={{ marginTop: 14, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <span className="pill">{mode === 'camera' ? 'Live WebRTC Optical Flow Active' : 'Interactive Demo Active'}</span>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                stopCamera();
                setMode('idle');
                soundEngine.playClick();
              }}
            >
              <CameraOff size={14} /> Step Away
            </button>
          </div>
        )}
        {error && <p style={{ margin: '10px 0 0', fontSize: '0.86rem', color: '#ffd391' }}>{error}</p>}
      </div>
    </div>
  );
};
