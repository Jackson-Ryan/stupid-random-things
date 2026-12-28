import React, { useEffect, useRef } from 'react';
import { useWizard, HOUSE_META } from '../context/WizardContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export const LumosCursor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { cursorTrail, house, activeSpell } = useWizard();
  const houseRef = useRef(house);
  const trailEnabledRef = useRef(cursorTrail);
  const mouseRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  houseRef.current = house;
  trailEnabledRef.current = cursorTrail;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const spawn = (x: number, y: number, count: number, speed: number, size: number) => {
      const baseColor = houseRef.current === 'hogwarts' ? '#ffe391' : HOUSE_META[houseRef.current].color;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const mag = Math.random() * speed;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 0.3,
          life: 0,
          maxLife: 24 + Math.random() * 26,
          size: size * (0.6 + Math.random() * 0.8),
          color: Math.random() > 0.35 ? baseColor : '#fff8df',
        });
      }
      if (particles.length > 260) {
        particles.splice(0, particles.length - 260);
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      document.documentElement.style.setProperty('--lx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--ly', `${e.clientY}px`);
      if (trailEnabledRef.current) {
        spawn(e.clientX, e.clientY, 2, 1.3, 2.5);
      }
    };

    const onDown = (e: PointerEvent) => {
      if (trailEnabledRef.current) {
        spawn(e.clientX, e.clientY, 16, 4.4, 3.2);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (trailEnabledRef.current) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += 1;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 + 0.035;
          const alpha = 1 - p.life / p.maxLife;
          ctx.save();
          ctx.globalAlpha = alpha * 0.85;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 55,
        }}
      />
      {activeSpell === 'lumos' && <div className="lumos-spotlight" aria-hidden="true" />}
    </>
  );
};
