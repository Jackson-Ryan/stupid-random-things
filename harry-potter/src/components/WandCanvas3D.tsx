import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { WandEntry, WoodGrainType } from '../data/wands';

export interface WandCanvasHandle {
  castSpell: () => void;
  zoomBy: (delta: number) => void;
  resetView: () => void;
}

interface Props {
  wand: WandEntry;
  autoRotate: boolean;
}

function createWoodTexture(hex: string, secondaryHex: string, grainType: WoodGrainType): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const lines = grainType === 'bone' ? 40 : grainType === 'ebony' ? 90 : 120;
  for (let i = 0; i < lines; i++) {
    const x = (i / lines) * size;
    const wave = (grainType === 'walnut' || grainType === 'oak' || grainType === 'yew') ? 16 : 7;
    const freq = 0.015 + Math.random() * 0.025;
    const phase = Math.random() * Math.PI * 2;
    ctx.strokeStyle = secondaryHex;
    ctx.globalAlpha = grainType === 'bone' ? 0.14 : 0.16 + Math.random() * 0.25;
    ctx.lineWidth = 1 + Math.random() * 3.2;
    ctx.beginPath();
    bctx.strokeStyle = Math.random() > 0.5 ? '#555' : '#aaa';
    bctx.globalAlpha = 0.25;
    bctx.lineWidth = ctx.lineWidth;
    bctx.beginPath();
    for (let y = 0; y <= size; y += 8) {
      const dx = Math.sin(y * freq + phase) * wave + Math.sin(y * 0.05 + i) * 3;
      if (y === 0) {
        ctx.moveTo(x + dx, y);
        bctx.moveTo(x + dx, y);
      } else {
        ctx.lineTo(x + dx, y);
        bctx.lineTo(x + dx, y);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Occasional knots
  const knotCount = grainType === 'bone' ? 0 : grainType === 'oak' || grainType === 'holly' ? 4 : 2;
  ctx.globalAlpha = 0.35;
  for (let k = 0; k < knotCount; k++) {
    const kx = Math.random() * size;
    const ky = Math.random() * size;
    const kr = 8 + Math.random() * 14;
    for (let r = kr; r > 2; r -= 3) {
      ctx.strokeStyle = secondaryHex;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(kx, ky, r * 0.65, r * 1.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function buildWandGroup(wand: WandEntry): { group: THREE.Group; tipPos: THREE.Vector3; disposables: Array<{ dispose: () => void }> } {
  const { meshConfig: mc } = wand;
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const { map, bumpMap } = createWoodTexture(mc.primaryColor, mc.secondaryColor, mc.woodGrainType);
  disposables.push(map, bumpMap);

  const woodMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.025,
    roughness: mc.roughness,
    metalness: mc.woodGrainType === 'ebony' ? 0.14 : 0.06,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: mc.accentColor,
    roughness: 0.35,
    metalness: 0.25,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: mc.metalColor,
    roughness: 0.25,
    metalness: 0.85,
  });
  disposables.push(woodMat, accentMat, metalMat);

  const glowColor = mc.runeGlow ?? wand.signatureSpellColor;
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  disposables.push(glowMat);

  const totalLen = 6.2 * mc.lengthScale;
  const half = totalLen / 2;

  // Build curved or straight main shaft
  const tipPos = new THREE.Vector3(0, half, 0);

  if (mc.archetype === 'curved' || mc.curveAmount > 0.09) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const y = -half + t * totalLen;
      const bend = Math.sin(t * Math.PI * 1.15) * mc.curveAmount * 2.1 + (t < 0.3 ? (0.3 - t) * -0.9 : 0);
      pts.push(new THREE.Vector3(bend, y, Math.sin(t * Math.PI) * 0.12));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const segs = 64;
    const radSegs = 16;
    const geo = new THREE.TubeGeometry(curve, segs, 0.14, radSegs, false);
    // Taper vertices cleanly from handle to tip
    const pos = geo.attributes.position;
    const center = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const ringIdx = Math.floor(i / (radSegs + 1));
      const t = ringIdx / segs;
      curve.getPointAt(Math.min(1, t), center);
      v.fromBufferAttribute(pos, i).sub(center);
      const scale = t < 0.28 ? 1.55 - t * 0.9 : Math.max(0.32, 1.3 - t * 1.02);
      v.multiplyScalar(scale).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const shaft = new THREE.Mesh(geo, woodMat);
    group.add(shaft);
    disposables.push(geo);
    tipPos.copy(curve.getPointAt(1));
  } else if (mc.archetype === 'rune-square') {
    const geo = new THREE.CylinderGeometry(0.055, 0.19, totalLen, 4, 24);
    const mesh = new THREE.Mesh(geo, woodMat);
    group.add(mesh);
    disposables.push(geo);
    // glowing rune rings
    for (let r = 0; r < 6; r++) {
      const ringGeo = new THREE.TorusGeometry(0.165 - r * 0.015, 0.013, 8, 4);
      const ring = new THREE.Mesh(ringGeo, glowMat);
      ring.rotation.x = Math.PI / 2;
      ring.rotation.z = Math.PI / 4;
      ring.position.y = -half + 0.65 + r * 0.34;
      group.add(ring);
      disposables.push(ringGeo);
    }
  } else {
    // Classic Lathe tapered wand shaft
    const lathePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const y = -half + t * totalLen;
      let r = t < 0.28 ? 0.2 - t * 0.08 : 0.175 * (1 - (t - 0.28) / 0.72) + 0.045;
      if (mc.archetype === 'elder') {
        r += Math.pow(Math.abs(Math.sin(t * Math.PI * 5)), 6) * 0.09;
      } else if (mc.archetype === 'turned' || mc.archetype === 'gothic') {
        if (t > 0.24 && t < 0.31) r += 0.045 * Math.sin(((t - 0.24) / 0.07) * Math.PI);
        if (t < 0.08) r += 0.04 * Math.sin((t / 0.08) * Math.PI);
      } else if (mc.archetype === 'twisted-bark' && t < 0.32) {
        r += 0.024 * Math.sin(t * 48);
      }
      lathePts.push(new THREE.Vector2(Math.max(0.02, r), y));
    }
    const geo = new THREE.LatheGeometry(lathePts, mc.archetype === 'faceted' ? 6 : 24);
    const shaft = new THREE.Mesh(geo, mc.archetype === 'umbrella' ? accentMat : woodMat);
    group.add(shaft);
    disposables.push(geo);
  }

  // Archetype-specific sculptural flourishes
  if (mc.archetype === 'elder') {
    for (let i = 0; i < 6; i++) {
      const y = -half + 0.5 + i * 0.95;
      const beadGeo = new THREE.SphereGeometry(0.24 - i * 0.022, 16, 12);
      beadGeo.scale(1, 0.75, 1);
      const bead = new THREE.Mesh(beadGeo, woodMat);
      bead.position.y = y;
      group.add(bead);
      disposables.push(beadGeo);

      const collarGeo = new THREE.TorusGeometry(0.18 - i * 0.015, 0.018, 10, 24);
      const collar = new THREE.Mesh(collarGeo, metalMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = y + 0.14;
      group.add(collar);
      disposables.push(collarGeo);
    }
    // Rune dots on pommel
    for (let k = 0; k < 4; k++) {
      const dotGeo = new THREE.OctahedronGeometry(0.032);
      const dot = new THREE.Mesh(dotGeo, glowMat);
      const a = (k / 4) * Math.PI * 2;
      dot.position.set(Math.cos(a) * 0.2, -half + 0.5, Math.sin(a) * 0.2);
      group.add(dot);
      disposables.push(dotGeo);
    }
  } else if (mc.archetype === 'vine') {
    const vPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const y = -half + 0.25 + t * (totalLen - 0.5);
      const r = (0.21 * (1 - t * 0.74)) + 0.025;
      const angle = t * Math.PI * 10;
      vPts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const vCurve = new THREE.CatmullRomCurve3(vPts);
    const vGeo = new THREE.TubeGeometry(vCurve, 120, 0.024, 8, false);
    const vine = new THREE.Mesh(vGeo, accentMat);
    group.add(vine);
    disposables.push(vGeo);
    // Tiny sculpted vine leaves
    const leafGeo = new THREE.ConeGeometry(0.055, 0.14, 5);
    disposables.push(leafGeo);
    for (let l = 1; l <= 12; l++) {
      const t = l / 14;
      const p = vCurve.getPointAt(t);
      const leaf = new THREE.Mesh(leafGeo, accentMat);
      leaf.position.copy(p);
      leaf.rotation.set(Math.random() * 1.4, Math.random() * 6.28, 0.8);
      group.add(leaf);
    }
  } else if (mc.archetype === 'bone') {
    // Pale hooked bone pommel (Voldemort)
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -half + 0.35, 0),
      new THREE.Vector3(0.08, -half - 0.05, 0),
      new THREE.Vector3(0.32, -half - 0.28, 0),
      new THREE.Vector3(0.18, -half - 0.52, 0),
    ]);
    const hGeo = new THREE.TubeGeometry(hookCurve, 24, 0.14, 12, false);
    const hook = new THREE.Mesh(hGeo, woodMat);
    group.add(hook);
    disposables.push(hGeo);
    const knuckleGeo = new THREE.SphereGeometry(0.22, 16, 12);
    const knuckle = new THREE.Mesh(knuckleGeo, accentMat);
    knuckle.position.y = -half + 0.9;
    knuckle.scale.set(1.05, 0.65, 1.05);
    group.add(knuckle);
    disposables.push(knuckleGeo);
  } else if (mc.archetype === 'serpent-cane') {
    // Silver Cobra head pommel + emerald eyes (Lucius Malfoy)
    const headGeo = new THREE.SphereGeometry(0.28, 20, 16);
    headGeo.scale(1.15, 0.85, 1.45);
    const head = new THREE.Mesh(headGeo, metalMat);
    head.position.set(0, -half - 0.08, 0.08);
    group.add(head);
    const hoodGeo = new THREE.TorusGeometry(0.26, 0.075, 10, 20, Math.PI * 1.4);
    const hood = new THREE.Mesh(hoodGeo, metalMat);
    hood.position.set(0, -half - 0.04, -0.02);
    hood.rotation.z = -Math.PI * 0.2;
    group.add(hood);
    const eyeGeo = new THREE.SphereGeometry(0.055, 12, 10);
    const eMat = new THREE.MeshStandardMaterial({ color: '#29e383', emissive: '#29e383', emissiveIntensity: 2.2 });
    const eyeL = new THREE.Mesh(eyeGeo, eMat);
    const eyeR = new THREE.Mesh(eyeGeo, eMat);
    eyeL.position.set(-0.15, -half - 0.05, 0.36);
    eyeR.position.set(0.15, -half - 0.05, 0.36);
    group.add(eyeL, eyeR);
    disposables.push(headGeo, hoodGeo, eyeGeo, eMat);
  } else if (mc.archetype === 'spiral') {
    const sPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 72; i++) {
      const t = i / 72;
      const y = -half + 0.18 + t * (totalLen - 0.55);
      const r = 0.19 * (1 - t * 0.72) + 0.022;
      const a = t * Math.PI * 12;
      sPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const sGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts), 96, 0.026, 8, false);
    const spiral = new THREE.Mesh(sGeo, accentMat);
    group.add(spiral);
    disposables.push(sGeo);
  } else if (mc.archetype === 'iron-band') {
    for (let i = 0; i < 5; i++) {
      const bGeo = new THREE.CylinderGeometry(0.22 - i * 0.015, 0.22 - i * 0.015, 0.11, 20);
      const band = new THREE.Mesh(bGeo, metalMat);
      band.position.y = -half + 0.35 + i * 0.42;
      group.add(band);
      disposables.push(bGeo);
    }
  } else if (mc.archetype === 'petal') {
    const pGeo = new THREE.SphereGeometry(0.18, 12, 10);
    pGeo.scale(0.55, 1.5, 0.25);
    disposables.push(pGeo);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(pGeo, accentMat);
      petal.position.set(Math.cos(a) * 0.16, -half + 0.06, Math.sin(a) * 0.16);
      petal.rotation.z = Math.cos(a) * 0.5;
      petal.rotation.x = -Math.sin(a) * 0.5;
      group.add(petal);
    }
  } else if (mc.archetype === 'shell') {
    for (let i = 0; i < 7; i++) {
      const segGeo = new THREE.RingGeometry(0.16 - i * 0.008, 0.21 - i * 0.008, 12);
      const cylGeo = new THREE.CylinderGeometry(0.19 - i * 0.008, 0.195 - i * 0.008, 0.12, 14);
      const ring = new THREE.Mesh(cylGeo, i % 2 === 0 ? accentMat : metalMat);
      ring.position.y = -half + 0.2 + i * 0.22;
      group.add(ring);
      disposables.push(segGeo, cylGeo);
    }
  } else if (mc.archetype === 'talon') {
    const tGeo = new THREE.ConeGeometry(0.065, 0.48, 8);
    disposables.push(tGeo);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const talon = new THREE.Mesh(tGeo, metalMat);
      talon.position.set(Math.cos(a) * 0.18, -half + 0.15, Math.sin(a) * 0.18);
      talon.rotation.z = -Math.cos(a) * 0.4;
      talon.rotation.x = Math.sin(a) * 0.4;
      group.add(talon);
    }
  } else if (mc.archetype === 'umbrella') {
    // Iconic Hagrid Pink Umbrella Canopy wrapped around his mended 16" oak wand!
    const canopyGeo = new THREE.ConeGeometry(0.76, 3.6, 8, 1, false);
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#e878a5', roughness: 0.65, metalness: 0.05 });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.y = 0.2;
    group.add(canopy);
    // Frilly trim collar
    const trimGeo = new THREE.TorusGeometry(0.74, 0.05, 8, 24);
    const trim = new THREE.Mesh(trimGeo, new THREE.MeshStandardMaterial({ color: '#b43e6c', roughness: 0.6 }));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -1.58;
    group.add(trim);
    // Oak crooked umbrella handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.6, 0),
      new THREE.Vector3(0, -2.55, 0),
      new THREE.Vector3(0.32, -2.88, 0),
      new THREE.Vector3(0.62, -2.6, 0),
    ]);
    const hGeo = new THREE.TubeGeometry(handleCurve, 20, 0.12, 12, false);
    const handle = new THREE.Mesh(hGeo, woodMat);
    group.add(handle);
    // Brass ferrule tip
    const ferGeo = new THREE.CylinderGeometry(0.03, 0.08, 0.7, 12);
    const ferrule = new THREE.Mesh(ferGeo, metalMat);
    ferrule.position.y = 2.3;
    group.add(ferrule);
    tipPos.set(0, 2.68, 0);
    disposables.push(canopyGeo, canopyMat, trimGeo, hGeo, ferGeo);
  } else {
    // Subtle pommel cap & brass collar for turned/gothic/twisted/faceted wands
    const capGeo = new THREE.SphereGeometry(0.215, 16, 12);
    const cap = new THREE.Mesh(capGeo, mc.archetype === 'gothic' ? metalMat : accentMat);
    cap.position.y = -half + 0.04;
    group.add(cap);
    const colGeo = new THREE.TorusGeometry(0.185, 0.024, 10, 24);
    const col = new THREE.Mesh(colGeo, metalMat);
    col.rotation.x = Math.PI / 2;
    col.position.y = -half + totalLen * 0.27;
    group.add(col);
    disposables.push(capGeo, colGeo);
  }

  // Slight natural tilt so the wand reads dynamically in 3D space
  group.rotation.z = -Math.PI * 0.34;
  group.rotation.x = 0.08;

  return { group, tipPos, disposables };
}

export const WandCanvas3D = forwardRef<WandCanvasHandle, Props>(({ wand, autoRotate }, ref) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    holder: THREE.Group;
    rimLight: THREE.PointLight;
    wandObj: ReturnType<typeof buildWandGroup> | null;
    sparkPoints: THREE.Points;
    sparkVel: Float32Array;
    sparkLife: { value: number; active: boolean; color: THREE.Color };
    beamMesh: THREE.Mesh;
    beamLife: { value: number };
    targetZoom: number;
    rotY: number;
    rotX: number;
    transition: { progress: number; dir: number };
  } | null>(null);

  useImperativeHandle(ref, () => ({
    castSpell: () => {
      const s = sceneRef.current;
      if (!s || !s.wandObj) return;
      const color = new THREE.Color(wand.signatureSpellColor);
      s.sparkLife.value = 1.0;
      s.sparkLife.active = true;
      s.sparkLife.color.copy(color);
      (s.sparkPoints.material as THREE.PointsMaterial).color.copy(color);
      (s.beamMesh.material as THREE.MeshBasicMaterial).color.copy(color);
      s.beamLife.value = 1.0;

      // Get world tip position
      const worldTip = s.wandObj.tipPos.clone().applyMatrix4(s.wandObj.group.matrixWorld);
      const posAttr = s.sparkPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(i, worldTip.x, worldTip.y, worldTip.z);
        const speed = 0.06 + Math.random() * 0.22;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        s.sparkVel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed + 0.08;
        s.sparkVel[i * 3 + 1] = Math.cos(phi) * speed + 0.03;
        s.sparkVel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      }
      posAttr.needsUpdate = true;
      s.beamMesh.position.copy(worldTip);
      s.beamMesh.lookAt(worldTip.x + 8, worldTip.y + 3.5, worldTip.z);
    },
    zoomBy: (delta: number) => {
      if (sceneRef.current) {
        sceneRef.current.targetZoom = Math.max(4.4, Math.min(11.5, sceneRef.current.targetZoom + delta));
      }
    },
    resetView: () => {
      if (sceneRef.current) {
        sceneRef.current.targetZoom = 7.4;
        sceneRef.current.rotX = 0;
        sceneRef.current.rotY = 0.25;
      }
    },
  }), [wand]);

  // Mount Three.js scene once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 100);
    camera.position.set(0, 0.2, 7.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    // Lighting
    const hemi = new THREE.HemisphereLight('#fff2d2', '#261a2e', 0.9);
    const key = new THREE.DirectionalLight('#ffecd0', 2.4);
    key.position.set(5, 7, 6);
    const fill = new THREE.DirectionalLight('#8bb2ff', 0.85);
    fill.position.set(-5, 1, 3);
    const rimLight = new THREE.PointLight('#d4af37', 3.2, 18);
    rimLight.position.set(-2, -1.5, -3);
    scene.add(hemi, key, fill, rimLight);

    // Ambient floating golden dust
    const dustCount = 120;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: '#ffe399', size: 0.055, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Spell burst particle system
    const sparkCount = 90;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = new Float32Array(sparkCount * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: '#ffe399',
      size: 0.16,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparkPoints);

    // Spell beam cylinder
    const beamGeo = new THREE.CylinderGeometry(0.025, 0.12, 10, 10, 1, true);
    beamGeo.translate(0, 5, 0);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#ff4242',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    scene.add(beamMesh);

    const holder = new THREE.Group();
    scene.add(holder);

    const state = {
      scene,
      camera,
      holder,
      rimLight,
      wandObj: null as ReturnType<typeof buildWandGroup> | null,
      sparkPoints,
      sparkVel,
      sparkLife: { value: 0, active: false, color: new THREE.Color('#ffd36a') },
      beamMesh,
      beamLife: { value: 0 },
      targetZoom: 7.4,
      rotY: 0.25,
      rotX: 0,
      transition: { progress: 1, dir: 1 },
    };
    sceneRef.current = state;

    // Pointer drag orbit
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = 'grabbing';
      dom.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      state.rotY += (e.clientX - lastX) * 0.011;
      state.rotX = Math.max(-0.9, Math.min(0.9, state.rotX + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
      dom.style.cursor = 'grab';
    };
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointerleave', onUp);

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!dragging && autoRotateRef.current) {
        state.rotY += 0.0055;
      }

      // Smooth arrival arc
      if (state.transition.progress < 1) {
        state.transition.progress = Math.min(1, state.transition.progress + 0.055);
      }
      const ease = 1 - Math.pow(1 - state.transition.progress, 3);
      holder.position.y = Math.sin(t * 1.4) * 0.14 + (1 - ease) * -0.9;
      holder.rotation.y = state.rotY + (1 - ease) * 0.85 * state.transition.dir;
      holder.rotation.x = state.rotX;
      camera.position.z += (state.targetZoom - camera.position.z) * 0.1;

      dust.rotation.y = t * 0.025;
      dust.position.y = Math.sin(t * 0.3) * 0.25;

      // Update spell particles
      if (state.sparkLife.active) {
        state.sparkLife.value = Math.max(0, state.sparkLife.value - 0.018);
        sparkMat.opacity = state.sparkLife.value;
        const pos = sparkGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          pos.setXYZ(
            i,
            pos.getX(i) + sparkVel[i * 3],
            pos.getY(i) + sparkVel[i * 3 + 1],
            pos.getZ(i) + sparkVel[i * 3 + 2]
          );
          sparkVel[i * 3] *= 0.96;
          sparkVel[i * 3 + 1] *= 0.96;
          sparkVel[i * 3 + 2] *= 0.96;
        }
        pos.needsUpdate = true;
        if (state.sparkLife.value <= 0) state.sparkLife.active = false;
      }

      if (state.beamLife.value > 0) {
        state.beamLife.value = Math.max(0, state.beamLife.value - 0.038);
        beamMat.opacity = state.beamLife.value * 0.78;
        beamMesh.scale.set(1 + (1 - state.beamLife.value) * 1.6, 1 + (1 - state.beamLife.value) * 1.6, 1);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointerleave', onUp);
      if (state.wandObj) {
        state.wandObj.disposables.forEach((d) => d.dispose());
      }
      dustGeo.dispose();
      dustMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Swap wand mesh cleanly when wand changes
  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    if (s.wandObj) {
      s.holder.remove(s.wandObj.group);
      s.wandObj.disposables.forEach((d) => d.dispose());
    }
    const built = buildWandGroup(wand);
    s.wandObj = built;
    s.holder.add(built.group);
    s.rimLight.color.set(wand.signatureSpellColor);
    s.transition = { progress: 0, dir: 1 };
    s.sparkLife.active = false;
    (s.sparkPoints.material as THREE.PointsMaterial).opacity = 0;
  }, [wand]);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 380,
        position: 'relative',
      }}
      aria-label={`Interactive 3D render of ${wand.name}`}
    />
  );
});

WandCanvas3D.displayName = 'WandCanvas3D';
