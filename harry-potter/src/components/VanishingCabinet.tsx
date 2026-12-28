import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Mail, Sparkles, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface PeerState {
  id: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  ts: number;
}

interface FlyingObject {
  kind: 'snitch' | 'owl' | 'bolt';
  x: number;
  y: number;
  vx: number;
  vy: number;
  label: string;
}

const CHANNEL_NAME = 'hogwarts-vanishing-cabinet-v1';

export const VanishingCabinet: React.FC<{ isTwin?: boolean }> = ({ isTwin = false }) => {
  const idRef = useRef(`cab-${Math.random().toString(36).slice(2, 8)}`);
  const chRef = useRef<BroadcastChannel | null>(null);
  const [peers, setPeers] = useState<PeerState[]>([]);
  const [lastLog, setLastLog] = useState<string>('Waiting for a linked cabinet window…');
  const [objects, setObjects] = useState<FlyingObject[]>([]);
  const [inlineSim, setInlineSim] = useState(false);
  const supported = typeof BroadcastChannel !== 'undefined';

  useEffect(() => {
    if (!supported) {
      setLastLog('BroadcastChannel unavailable — inline twin simulator ready below.');
      return;
    }
    const ch = new BroadcastChannel(CHANNEL_NAME);
    chRef.current = ch;
    const peerMap = new Map<string, PeerState>();

    const broadcastPos = () => {
      const cx = window.screenX + window.innerWidth / 2;
      const cy = window.screenY + window.innerHeight / 2;
      ch.postMessage({ type: 'ping', id: idRef.current, cx, cy, w: window.innerWidth, h: window.innerHeight, ts: Date.now() });
      // prune stale peers
      const now = Date.now();
      let changed = false;
      peerMap.forEach((p, k) => {
        if (now - p.ts > 1600) {
          peerMap.delete(k);
          changed = true;
        }
      });
      if (changed) setPeers(Array.from(peerMap.values()));
    };

    ch.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || msg.id === idRef.current) return;
      if (msg.type === 'ping') {
        peerMap.set(msg.id, { id: msg.id, cx: msg.cx, cy: msg.cy, w: msg.w, h: msg.h, ts: Date.now() });
        setPeers(Array.from(peerMap.values()));
      } else if (msg.type === 'send-object') {
        soundEngine.playPortalWhoosh();
        setLastLog(`Received ${msg.label} from twin cabinet window!`);
        const fromLeft = msg.dx < 0;
        setObjects((prev) => [
          ...prev.slice(-4),
          {
            kind: msg.kind,
            x: fromLeft ? 10 : 90,
            y: 50,
            vx: fromLeft ? 1.8 : -1.8,
            vy: (Math.random() - 0.5) * 0.6,
            label: msg.label,
          },
        ]);
      }
    };

    const iv = window.setInterval(broadcastPos, 180);
    broadcastPos();

    return () => {
      window.clearInterval(iv);
      ch.close();
      chRef.current = null;
    };
  }, [supported]);

  // Animate flying objects inside the cabinet box
  useEffect(() => {
    if (objects.length === 0) return;
    const iv = window.setInterval(() => {
      setObjects((prev) =>
        prev
          .map((o) => ({ ...o, x: o.x + o.vx, y: o.y + o.vy }))
          .filter((o) => o.x >= -15 && o.x <= 115)
      );
    }, 24);
    return () => window.clearInterval(iv);
  }, [objects.length]);

  const sendObject = (kind: 'snitch' | 'owl' | 'bolt', label: string) => {
    soundEngine.playPortalWhoosh();
    const myCx = window.screenX + window.innerWidth / 2;
    const target = peers[0];
    const dir = target ? Math.sign(target.cx - myCx) || 1 : 1;

    setObjects((prev) => [
      ...prev.slice(-4),
      { kind, x: 50, y: 50, vx: dir * 2.4, vy: -0.25, label },
    ]);

    if (target && chRef.current) {
      chRef.current.postMessage({ type: 'send-object', id: idRef.current, kind, label, dx: -dir });
      setLastLog(`Sent ${label} through the Vanishing Cabinet to your twin window!`);
    } else {
      setInlineSim(true);
      setLastLog(`Released ${label}! Open a Twin Cabinet Window to watch it literally fly across browser windows.`);
    }
  };

  const openTwinWindow = () => {
    const base = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/magic-lab?portal=twin`;
    const left = Math.min(window.screen.availWidth - 460, window.screenX + 460);
    const win = window.open(base, 'hogwarts-twin-cabinet', `width=440,height=540,left=${Math.max(40, left)},top=${Math.max(40, window.screenY + 40)}`);
    soundEngine.playPortalWhoosh();
    if (!win) {
      setInlineSim(true);
      setLastLog('Popup blocked by browser — using the inline Twin Cabinet simulator instead!');
    } else {
      setLastLog('Twin Cabinet summoned! Arrange the two windows side-by-side and send the Snitch.');
    }
  };

  const myCx = window.screenX + window.innerWidth / 2;
  const myCy = window.screenY + window.innerHeight / 2;
  const peer = peers[0];
  const angleRad = peer ? Math.atan2(peer.cy - myCy, peer.cx - myCx) : 0;
  const distPx = peer ? Math.round(Math.hypot(peer.cx - myCx, peer.cy - myCy)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill">BroadcastChannel + screenX/screenY</span>
          <span className="pill" style={{ color: peer ? '#7ee7b8' : 'var(--accent-bright)' }}>
            {peer ? `Linked: ${peers.length} Twin Window (${distPx}px away)` : 'No Twin Window Detected'}
          </span>
        </div>
        {!isTwin && (
          <button type="button" className="gold-btn" onClick={openTwinWindow}>
            <ExternalLink size={14} /> Summon Twin Cabinet Window
          </button>
        )}
      </div>

      {/* Main Cabinet Viewport */}
      <div
        style={{
          position: 'relative',
          height: 260,
          borderRadius: 18,
          overflow: 'hidden',
          border: '2px solid var(--border-gold)',
          background: 'radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.22), rgba(14, 10, 22, 0.96) 72%)',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {/* Spatial conduit line pointing toward companion window */}
        {peer && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '60%',
              height: 4,
              transformOrigin: '0% 50%',
              transform: `rotate(${(angleRad * 180) / Math.PI}deg)`,
              background: 'linear-gradient(90deg, #ffe391, #a855f7, transparent)',
              boxShadow: '0 0 18px #c084fc',
              pointerEvents: 'none',
            }}
          />
        )}

        <div style={{ textAlign: 'center', zIndex: 2, padding: 20 }}>
          <div style={{ fontSize: 42, marginBottom: 6 }}>🚪✨</div>
          <p style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--accent-bright)', letterSpacing: '0.06em' }}>
            {isTwin ? 'Twin Cabinet — Borgin & Burkes' : 'Primary Cabinet — Room of Requirement'}
          </p>
          <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{lastLog}</p>
        </div>

        {/* Flying enchanted objects */}
        {objects.map((o, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${o.x}%`,
              top: `${o.y}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: 32,
              filter: 'drop-shadow(0 0 14px #ffe391)',
              zIndex: 5,
              pointerEvents: 'none',
            }}
          >
            {o.kind === 'snitch' ? '🟡✨' : o.kind === 'owl' ? '🦉📜' : '⚡'}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="gold-btn" onClick={() => sendObject('snitch', 'Golden Snitch')}>
          <Sparkles size={15} /> Release Golden Snitch
        </button>
        <button type="button" className="ghost-btn" onClick={() => sendObject('owl', 'Owl Post Letter')}>
          <Mail size={15} /> Send Owl Post
        </button>
        <button type="button" className="ghost-btn" onClick={() => sendObject('bolt', 'Patronus Bolt')}>
          <Zap size={15} /> Fire Spell Bolt
        </button>
      </div>

      {inlineSim && !peer && !isTwin && (
        <div className="ornate-card" style={{ padding: 14, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--accent-bright)' }}>Pro tip:</strong> Try clicking <em>Summon Twin Cabinet Window</em> (or open this same page in a second browser window side-by-side) — the two cabinets instantly detect each other&apos;s physical monitor coordinates and tether a live golden beam between windows!
        </div>
      )}
    </div>
  );
};
