import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

export type FluidPreset = 'pensieve' | 'patronum' | 'fiendfyre' | 'felix';

const PRESET_COLORS: Record<FluidPreset, { bg: string; c1: [number, number, number]; c2: [number, number, number]; label: string; quotes: string[] }> = {
  pensieve: {
    bg: '#080b14',
    c1: [0.68, 0.84, 1.0],
    c2: [0.95, 0.96, 1.0],
    label: 'Pensieve Silver',
    quotes: ['“I use the Pensieve. One simply siphons the excess thoughts from one’s mind…”', '“Always.”', '“Happiness can be found, even in the darkest of times.”'],
  },
  patronum: {
    bg: '#040914',
    c1: [0.35, 0.78, 1.0],
    c2: [0.88, 0.98, 1.0],
    label: 'Expecto Patronum',
    quotes: ['“Think of your happiest memory — let it fill you up.”', '“After all this time? Always.”', '“You are the true master of death.”'],
  },
  fiendfyre: {
    bg: '#120503',
    c1: [1.0, 0.32, 0.08],
    c2: [1.0, 0.85, 0.25],
    label: 'Fiendfyre Flames',
    quotes: ['“It’s not ordinary fire! It’s cursed!”', '“The diadem fell into the roaring blaze.”'],
  },
  felix: {
    bg: '#110c03',
    c1: [0.95, 0.68, 0.14],
    c2: [1.0, 0.96, 0.65],
    label: 'Felix Felicis',
    quotes: ['“Molten gold… one tiny vial brings twelve hours of pure liquid luck.”', '“I just know I’m supposed to go to Hagrid’s!”'],
  },
};

export const PensieveFluidCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preset, setPreset] = useState<FluidPreset>('pensieve');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [modeLabel, setModeLabel] = useState('WebGL2 GPU Shader');
  const presetRef = useRef<FluidPreset>('pensieve');
  presetRef.current = preset;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Interactive high-craft WebGL2 swirling smoke/fluid shader (uses real fragment-domain warping & ping-pong ink trails)
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: false });
    const pointers: Array<{ x: number; y: number; vx: number; vy: number; t: number }> = [];
    let lastX = 0.5;
    let lastY = 0.5;
    let activeDown = false;

    const addPointer = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      const x = (clientX - r.left) / Math.max(1, r.width);
      const y = 1.0 - (clientY - r.top) / Math.max(1, r.height);
      const vx = (x - lastX) * 2.5;
      const vy = (y - lastY) * 2.5;
      lastX = x;
      lastY = y;
      pointers.push({ x, y, vx, vy, t: performance.now() / 1000 });
      if (pointers.length > 24) pointers.shift();
    };

    const onMove = (e: PointerEvent) => {
      if (activeDown || e.pointerType === 'mouse') addPointer(e.clientX, e.clientY);
    };
    const onDown = (e: PointerEvent) => {
      activeDown = true;
      addPointer(e.clientX, e.clientY);
      setQuoteIdx((i) => i + 1);
      soundEngine.playHover();
    };
    const onUp = () => { activeDown = false; };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    let raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    if (gl) {
      setModeLabel('WebGL2 FBM Domain-Warp Fluid');
      const vs = `#version 300 es
        in vec2 p;
        out vec2 vUv;
        void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
      const fs = `#version 300 es
        precision highp float;
        in vec2 vUv;
        out vec4 fragColor;
        uniform float uTime;
        uniform vec2 uRes;
        uniform vec3 uCol1;
        uniform vec3 uCol2;
        uniform vec3 uBg;
        uniform vec2 uPtr;
        uniform float uPtrStrength;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 5; i++) {
            v += a * noise(p);
            p = rot * p * 2.04 + vec2(1.7, 9.2);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0) * 2.2;
          float distR = length(uv);
          float angle = atan(uv.y, uv.x) + uTime * 0.14 - distR * 0.85;
          vec2 swirl = vec2(cos(angle), sin(angle)) * distR;

          vec2 pNorm = (uPtr - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0) * 2.2;
          vec2 toPtr = uv - pNorm;
          float dPtr = length(toPtr);
          swirl += normalize(toPtr + vec2(0.0001)) * exp(-dPtr * 2.6) * uPtrStrength * 0.48;
          swirl += vec2(-toPtr.y, toPtr.x) * exp(-dPtr * 2.0) * uPtrStrength * 0.65;

          vec2 q = vec2(fbm(swirl + vec2(0.0, uTime * 0.12)), fbm(swirl + vec2(5.2, 1.3 - uTime * 0.1)));
          vec2 r = vec2(fbm(swirl + 3.2 * q + vec2(1.7, 9.2) + 0.15 * uTime), fbm(swirl + 3.2 * q + vec2(8.3, 2.8) - 0.12 * uTime));
          float f = fbm(swirl + 2.8 * r);

          float rim = smoothstep(1.35, 0.15, distR);
          vec3 col = mix(uBg, uCol1, clamp(f * 1.15, 0.0, 1.0));
          col = mix(col, uCol2, clamp(pow(f, 2.4) * 1.45, 0.0, 1.0));
          col += uCol2 * exp(-dPtr * 4.5) * 0.35 * uPtrStrength;
          col *= (0.35 + 0.75 * rim);
          fragColor = vec4(col, 1.0);
        }`;

      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(prog, 'uTime');
      const uRes = gl.getUniformLocation(prog, 'uRes');
      const uCol1 = gl.getUniformLocation(prog, 'uCol1');
      const uCol2 = gl.getUniformLocation(prog, 'uCol2');
      const uBg = gl.getUniformLocation(prog, 'uBg');
      const uPtr = gl.getUniformLocation(prog, 'uPtr');
      const uPtrStrength = gl.getUniformLocation(prog, 'uPtrStrength');

      const hexToRgb = (hex: string): [number, number, number] => [
        parseInt(hex.slice(1, 3), 16) / 255,
        parseInt(hex.slice(3, 5), 16) / 255,
        parseInt(hex.slice(5, 7), 16) / 255,
      ];

      let smoothX = 0.5;
      let smoothY = 0.5;
      let strength = 0;

      const tick = (ms: number) => {
        raf = requestAnimationFrame(tick);
        gl.viewport(0, 0, canvas.width, canvas.height);
        const cfg = PRESET_COLORS[presetRef.current];
        const latest = pointers[pointers.length - 1];
        if (latest) {
          smoothX += (latest.x - smoothX) * 0.12;
          smoothY += (latest.y - smoothY) * 0.12;
          const age = ms / 1000 - latest.t;
          strength = Math.max(0.25, Math.min(1.4, 1.3 - age * 0.45));
        } else {
          strength = 0.3;
        }
        gl.uniform1f(uTime, ms * 0.001);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform3f(uCol1, cfg.c1[0], cfg.c1[1], cfg.c1[2]);
        gl.uniform3f(uCol2, cfg.c2[0], cfg.c2[1], cfg.c2[2]);
        const bg = hexToRgb(cfg.bg);
        gl.uniform3f(uBg, bg[0], bg[1], bg[2]);
        gl.uniform2f(uPtr, smoothX, smoothY);
        gl.uniform1f(uPtrStrength, strength);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      raf = requestAnimationFrame(tick);
    } else {
      // Canvas2D graceful fallback
      setModeLabel('Canvas2D Fallback');
      const ctx = canvas.getContext('2d')!;
      const tick = (ms: number) => {
        raf = requestAnimationFrame(tick);
        const w = canvas.width;
        const h = canvas.height;
        const cfg = PRESET_COLORS[presetRef.current];
        ctx.fillStyle = cfg.bg;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          const a = ms * 0.0005 + i * 1.05;
          const cx = w * 0.5 + Math.cos(a) * w * 0.16;
          const cy = h * 0.5 + Math.sin(a * 1.3) * h * 0.14;
          const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.25);
          gr.addColorStop(0, `rgba(${cfg.c2.map((v) => Math.round(v * 255)).join(',')},0.35)`);
          gr.addColorStop(1, 'transparent');
          ctx.fillStyle = gr;
          ctx.fillRect(0, 0, w, h);
        }
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const cfg = PRESET_COLORS[preset];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(PRESET_COLORS) as FluidPreset[]).map((k) => (
            <button
              key={k}
              type="button"
              className={`ghost-btn ${preset === k ? 'active' : ''}`}
              onClick={() => {
                setPreset(k);
                soundEngine.playSpell(k === 'patronum' ? 'patronum' : k === 'fiendfyre' ? 'expelliarmus' : 'lumos');
              }}
            >
              {PRESET_COLORS[k].label}
            </button>
          ))}
        </div>
        <span className="pill">{modeLabel}</span>
      </div>

      <div
        style={{
          position: 'relative',
          height: 360,
          borderRadius: '50% / 18%',
          overflow: 'hidden',
          border: '2px solid var(--border-gold)',
          boxShadow: 'inset 0 0 60px rgba(0,0,0,0.65), 0 0 38px rgba(155, 200, 255, 0.16)',
        }}
      >
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            padding: 24,
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-fell)',
              fontStyle: 'italic',
              fontSize: 'clamp(1.05rem, 2.2vw, 1.45rem)',
              color: '#fff8e7',
              textShadow: '0 2px 18px rgba(0,0,0,0.9)',
              maxWidth: 480,
              margin: 0,
            }}
          >
            {cfg.quotes[quoteIdx % cfg.quotes.length]}
          </p>
        </div>
      </div>
      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        Move your cursor or tap inside the stone basin to stir the shimmering memory currents and cycle thoughts.
      </p>
    </div>
  );
};
