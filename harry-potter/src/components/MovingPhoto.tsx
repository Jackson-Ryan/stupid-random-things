import React, { useEffect, useRef } from 'react';
import { MovingPhotoScene } from '../data/prophetAndTimeline';

const BASE = import.meta.env.BASE_URL;

const SCENE_IMAGE: Record<MovingPhotoScene, string> = {
  sirius: `${BASE}images/prophet/prophet-sirius.webp`,
  firebolt: `${BASE}images/prophet/prophet-firebolt.webp`,
  express: `${BASE}images/prophet/prophet-express.webp`,
  darkmark: `${BASE}images/prophet/prophet-darkmark.webp`,
  dementors: `${BASE}images/prophet/prophet-dementors.webp`,
  hogwarts: `${BASE}images/prophet/prophet-victory.webp`,
};

interface Props {
  scene: MovingPhotoScene;
  width?: number;
  height?: number;
}

export const MovingPhoto: React.FC<Props> = ({ scene, width = 640, height = 400 }) => {
  const overlayRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = overlayRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (scene === 'sirius') {
        // Driving sepia rain & swirling mist
        ctx.strokeStyle = 'rgba(244, 229, 198, 0.24)';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 28; r++) {
          const rx = ((r * 73 + t * 130) % w);
          const ry = ((r * 97 + t * 340) % h);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 6, ry + 22);
          ctx.stroke();
        }
        const mist = ctx.createLinearGradient(0, h * 0.6, 0, h);
        mist.addColorStop(0, 'transparent');
        mist.addColorStop(1, `rgba(224,205,170,${0.18 + Math.sin(t * 2) * 0.08})`);
        ctx.fillStyle = mist;
        ctx.fillRect(0, h * 0.5, w, h * 0.5);
      } else if (scene === 'express') {
        // Drifting warm steam billows
        for (let s = 0; s < 10; s++) {
          const sx = ((t * 36 + s * 64) % (w + 120)) - 60;
          const sy = h * 0.34 - Math.sin(t + s) * 20;
          const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 46 + s * 2);
          g.addColorStop(0, 'rgba(248, 238, 218, 0.26)');
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, 46 + s * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (scene === 'darkmark') {
        // Eerie pulsing emerald sky glow
        const pulse = 0.2 + Math.sin(t * 2.2) * 0.1;
        const g = ctx.createRadialGradient(w * 0.5, h * 0.36, 12, w * 0.5, h * 0.36, w * 0.45);
        g.addColorStop(0, `rgba(60, 255, 130, ${pulse})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      } else if (scene === 'firebolt') {
        // Glinting Golden Snitch streaking across
        const sx = (w * 0.5) + Math.sin(t * 2.6) * (w * 0.34);
        const sy = (h * 0.36) + Math.cos(t * 3.8) * (h * 0.16);
        const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, 22);
        g.addColorStop(0, 'rgba(255, 235, 140, 0.92)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, 22, 0, Math.PI * 2);
        ctx.fill();
      } else if (scene === 'dementors') {
        // Drifting cold fog band
        const drift = Math.sin(t * 0.9) * 32;
        const g = ctx.createRadialGradient(w * 0.5 + drift, h * 0.65, 20, w * 0.5 + drift, h * 0.65, w * 0.5);
        g.addColorStop(0, 'rgba(220, 228, 235, 0.2)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      } else {
        // Radiant shifting golden dawn beams
        ctx.save();
        ctx.globalAlpha = 0.14 + Math.sin(t * 1.4) * 0.06;
        ctx.fillStyle = '#ffeab0';
        ctx.beginPath();
        ctx.moveTo(w * 0.48, 0);
        ctx.lineTo(w * 0.22 + Math.sin(t) * 18, h);
        ctx.lineTo(w * 0.42 + Math.sin(t) * 18, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scene]);

  return (
    <div
      style={{
        position: 'relative',
        aspectRatio: '16 / 10',
        overflow: 'hidden',
        borderRadius: 2,
        border: '2px solid rgba(54, 36, 18, 0.72)',
        background: '#1c150f',
      }}
    >
      <img
        src={SCENE_IMAGE[scene]}
        alt={`Daily Prophet moving photograph: ${scene}`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          filter: scene === 'darkmark' ? 'contrast(1.06)' : 'sepia(0.24) contrast(1.05)',
          animation: 'kenBurns 18s ease-in-out infinite',
        }}
      />
      <canvas
        ref={overlayRef}
        width={width}
        height={height}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: 8,
          right: 8,
          padding: '2px 7px',
          fontSize: '9px',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: '#f6ebd4',
          background: 'rgba(26, 18, 10, 0.72)',
          border: '1px solid rgba(201,162,75,0.45)',
        }}
      >
        ● Moving Print
      </span>
    </div>
  );
};
