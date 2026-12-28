import React, { useEffect, useRef } from 'react';
import { MovingPhotoScene } from '../data/prophetAndTimeline';

interface Props {
  scene: MovingPhotoScene;
  width?: number;
  height?: number;
}

export const MovingPhoto: React.FC<Props> = ({ scene, width = 560, height = 340 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const t = ms * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      // Sepia / newsprint base
      ctx.fillStyle = scene === 'darkmark' ? '#121814' : '#251e16';
      ctx.fillRect(0, 0, w, h);

      if (scene === 'sirius') {
        const gr = ctx.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.65);
        gr.addColorStop(0, '#6a5b46');
        gr.addColorStop(1, '#1d1711');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
        // Animated shouting silhouette + trembling beard/hair
        const shakeX = Math.sin(t * 9) * 3;
        const shakeY = Math.cos(t * 7) * 2;
        ctx.save();
        ctx.translate(w / 2 + shakeX, h * 0.56 + shakeY);
        ctx.fillStyle = '#18130f';
        ctx.beginPath();
        ctx.ellipse(0, -10, 62 + Math.sin(t * 5) * 4, 86, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wild hair strands
        for (let i = 0; i < 10; i++) {
          ctx.strokeStyle = '#14100d';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(-45 + i * 10, -68);
          ctx.quadraticCurveTo(-55 + i * 12 + Math.sin(t * 4 + i) * 14, -10, -60 + i * 13, 60);
          ctx.stroke();
        }
        // Face glow
        ctx.fillStyle = '#d3c2a1';
        ctx.beginPath();
        ctx.ellipse(0, -16, 36, 48, 0, 0, Math.PI * 2);
        ctx.fill();
        // Flashing eyes & shouting mouth
        ctx.fillStyle = '#16110d';
        ctx.beginPath(); ctx.arc(-14, -26, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(14, -26, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 6, 15, 10 + Math.abs(Math.sin(t * 4)) * 12, 0, 0, Math.PI * 2); ctx.fill();
        // Azkaban number plaque
        ctx.fillStyle = '#e5d4b0';
        ctx.fillRect(-52, 54, 104, 28);
        ctx.fillStyle = '#1c150f';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PRISONER 390', 0, 73);
        ctx.restore();
        // Rain streaks
        ctx.strokeStyle = 'rgba(235,220,185,0.22)';
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 24; r++) {
          const rx = ((r * 73 + t * 140) % w);
          const ry = ((r * 97 + t * 360) % h);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 26); ctx.stroke();
        }
      } else if (scene === 'express') {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#4f4335'); sky.addColorStop(1, '#261e16');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        // Rolling hills
        ctx.fillStyle = '#2d241b';
        ctx.beginPath(); ctx.moveTo(0, h * 0.72); ctx.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.65, h * 0.68); ctx.lineTo(w, h * 0.58); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
        // Stone viaduct arches
        ctx.fillStyle = '#6f5f47';
        ctx.fillRect(0, h * 0.58, w, 24);
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(i * 100 + 8, h * 0.6, 28, h * 0.4);
          ctx.fillStyle = '#2a2219';
          ctx.beginPath(); ctx.arc(i * 100 + 62, h * 0.66, 26, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#6f5f47';
        }
        // Moving Hogwarts Express
        const tx = ((t * 95) % (w + 260)) - 220;
        ctx.fillStyle = '#8b2626';
        ctx.fillRect(tx, h * 0.49, 180, 30);
        ctx.fillStyle = '#181410';
        ctx.fillRect(tx + 145, h * 0.43, 18, 22);
        // Golden carriage windows
        ctx.fillStyle = '#f2d38a';
        for (let c = 0; c < 6; c++) ctx.fillRect(tx + 12 + c * 22, h * 0.52, 14, 10);
        // Billowing steam puffs
        for (let s = 0; s < 14; s++) {
          const sx = tx + 150 - s * 22 - Math.sin(t * 2 + s) * 8;
          const sy = h * 0.4 - s * 7;
          ctx.fillStyle = `rgba(235,222,198,${Math.max(0, 0.55 - s * 0.038)})`;
          ctx.beginPath(); ctx.arc(sx, sy, 10 + s * 2.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (scene === 'firebolt') {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#5a4d3a'); bg.addColorStop(1, '#261f17');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // Drifting clouds
        for (let c = 0; c < 6; c++) {
          const cx = ((w + 180) - ((t * (55 + c * 14) + c * 130) % (w + 260)));
          const cy = 50 + (c % 3) * 85;
          ctx.fillStyle = 'rgba(232,216,184,0.22)';
          ctx.beginPath(); ctx.ellipse(cx, cy, 85, 22, 0, 0, Math.PI * 2); ctx.fill();
        }
        // Banking rider silhouette
        const py = h * 0.5 + Math.sin(t * 2.8) * 32;
        const rot = Math.cos(t * 2.8) * 0.22;
        ctx.save(); ctx.translate(w * 0.5, py); ctx.rotate(rot);
        ctx.strokeStyle = '#1b140d'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-78, 6); ctx.lineTo(74, -4); ctx.stroke();
        // Broom twigs
        ctx.fillStyle = '#5a3d24'; ctx.beginPath(); ctx.ellipse(-86, 8, 22, 10, 0.1, 0, Math.PI * 2); ctx.fill();
        // Rider + billowing scarf
        ctx.fillStyle = '#17110b';
        ctx.beginPath(); ctx.arc(14, -22, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-10, -14, 34, 18);
        ctx.strokeStyle = '#9b2c2c'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(-40, -16 + Math.sin(t * 9) * 10, -76, -8 + Math.cos(t * 8) * 12); ctx.stroke();
        // Gleaming Golden Snitch ahead
        const snX = 128 + Math.sin(t * 4) * 24;
        const snY = -28 + Math.cos(t * 5) * 20;
        ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(snX, snY, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2;
        const wf = Math.sin(t * 32) * 10;
        ctx.beginPath(); ctx.moveTo(snX, snY); ctx.lineTo(snX - 18, snY - 8 + wf); ctx.moveTo(snX, snY); ctx.lineTo(snX + 18, snY - 8 - wf); ctx.stroke();
        ctx.restore();
      } else if (scene === 'darkmark') {
        const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.65);
        bg.addColorStop(0, `rgba(60,255,120,${0.25 + Math.sin(t * 2) * 0.08})`);
        bg.addColorStop(1, '#080e0a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // Glowing emerald skull + serpent tongue
        ctx.save(); ctx.translate(w / 2, h * 0.44 + Math.sin(t * 1.8) * 6);
        ctx.shadowColor = '#39ff6d'; ctx.shadowBlur = 24;
        ctx.fillStyle = '#9dffb4';
        ctx.beginPath(); ctx.arc(0, -10, 56, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-34, 18, 68, 36);
        ctx.fillStyle = '#080e0a'; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(-22, -12, 14, 0, Math.PI * 2); ctx.arc(22, -12, 14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-9, 20); ctx.lineTo(9, 20); ctx.closePath(); ctx.fill();
        // Slithering serpent emerging
        ctx.strokeStyle = '#6dff98'; ctx.lineWidth = 10; ctx.shadowColor = '#39ff6d'; ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const sx = Math.sin(i * 0.45 + t * 3.2) * (16 + i * 0.6);
          const sy = 40 + i * 5.2;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      } else if (scene === 'dementors') {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#3a342c'); bg.addColorStop(1, '#141210');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // Moon
        ctx.fillStyle = 'rgba(235,225,198,0.65)'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, 28, 0, Math.PI * 2); ctx.fill();
        // Three gliding hooded Dementors
        for (let i = 0; i < 3; i++) {
          const dx = w * (0.24 + i * 0.26) + Math.sin(t * 0.9 + i * 2) * 28;
          const dy = h * (0.45 + (i % 2) * 0.08) + Math.cos(t * 1.4 + i) * 14;
          ctx.save(); ctx.translate(dx, dy);
          ctx.fillStyle = 'rgba(12,11,14,0.92)';
          ctx.beginPath(); ctx.moveTo(0, -48); ctx.quadraticCurveTo(28, 0, 34 + Math.sin(t * 3 + i) * 8, 72); ctx.lineTo(-34 + Math.cos(t * 3 + i) * 8, 72); ctx.quadraticCurveTo(-28, 0, 0, -48); ctx.fill();
          ctx.restore();
        }
        // Frost mist drifting
        ctx.fillStyle = 'rgba(210,218,225,0.16)';
        ctx.fillRect(0, h * 0.74, w, h * 0.26);
      } else {
        // Golden dawn over Hogwarts silhouette
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#5a4326'); sky.addColorStop(0.65, '#c7974a'); sky.addColorStop(1, '#261a0e');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        // Pulsing sunrise
        ctx.fillStyle = `rgba(255,244,195,${0.65 + Math.sin(t * 1.5) * 0.12})`;
        ctx.beginPath(); ctx.arc(w * 0.5, h * 0.66, 72 + Math.sin(t) * 6, 0, Math.PI * 2); ctx.fill();
        // Hogwarts spire silhouettes
        ctx.fillStyle = '#18120c';
        const spires = [[0.18, 0.44, 24], [0.28, 0.34, 30], [0.4, 0.22, 26], [0.5, 0.16, 36], [0.64, 0.29, 28], [0.76, 0.42, 26], [0.85, 0.5, 22]];
        ctx.fillRect(w * 0.14, h * 0.56, w * 0.74, h * 0.44);
        spires.forEach(([sx, sy, sw]) => {
          ctx.fillRect(w * sx - sw / 2, h * sy, sw, h * 0.65);
          ctx.beginPath(); ctx.moveTo(w * sx - sw * 0.65, h * sy); ctx.lineTo(w * sx, h * (sy - 0.1)); ctx.lineTo(w * sx + sw * 0.65, h * sy); ctx.fill();
        });
        // Soaring doves / owls
        ctx.strokeStyle = '#fff5d4'; ctx.lineWidth = 2;
        for (let b = 0; b < 5; b++) {
          const bx = ((t * 40 + b * 110) % (w + 60)) - 30;
          const by = 60 + b * 24 + Math.sin(t * 3 + b) * 8;
          ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.quadraticCurveTo(bx - 4, by - 7, bx, by); ctx.quadraticCurveTo(bx + 4, by - 7, bx + 10, by); ctx.stroke();
        }
      }

      // Film grain & vignette
      ctx.strokeStyle = 'rgba(20,14,8,0.45)';
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, w, h);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scene]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 6,
        border: '2px solid rgba(56,40,22,0.75)',
        filter: 'sepia(0.18) contrast(1.06)',
      }}
      aria-label={`Animated moving photograph: ${scene}`}
    />
  );
};
