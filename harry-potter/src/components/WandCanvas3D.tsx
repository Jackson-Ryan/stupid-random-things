import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { WandEntry, WoodGrainType } from '../data/wands';

export interface WandCanvasHandle {
  castSpell: () => void;
  zoomBy: (delta: number) => void;
  resetView: () => void;
}

interface Props {
  wand: WandEntry;
  autoRotate: boolean;
  xray?: boolean;
  thumbMode?: boolean;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,244,200,0.82)');
  g.addColorStop(0.55, 'rgba(255,200,120,0.2)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** Synchronized 1024x1024 Albedo + Tangent-Space Normal + Roughness PBR maps */
function createWoodPBR(hex: string, secondaryHex: string, grainType: WoodGrainType) {
  const size = 512; // sharp 512x512 on wand surface (< 200px screen diameter) keeps swap instant & smooth
  const albedoC = document.createElement('canvas');
  albedoC.width = size; albedoC.height = size;
  const actx = albedoC.getContext('2d')!;

  const heightC = document.createElement('canvas');
  heightC.width = size; heightC.height = size;
  const hctx = heightC.getContext('2d')!;

  const roughC = document.createElement('canvas');
  roughC.width = size; roughC.height = size;
  const rctx = roughC.getContext('2d')!;

  actx.fillStyle = hex;
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);
  const baseRough = grainType === 'ebony' || grainType === 'rosewood' ? 92 : grainType === 'bone' ? 112 : 138;
  rctx.fillStyle = `rgb(${baseRough},${baseRough},${baseRough})`;
  rctx.fillRect(0, 0, size, size);

  const lines = grainType === 'bone' ? 55 : grainType === 'ebony' ? 110 : 155;
  for (let i = 0; i < lines; i++) {
    const x = (i / lines) * size;
    const wave = grainType === 'walnut' || grainType === 'oak' || grainType === 'yew' ? 18 : 8;
    const freq = 0.014 + (i % 7) * 0.004;
    const phase = i * 1.13;
    const lw = 1 + (i % 4) * 0.9;

    actx.strokeStyle = secondaryHex;
    actx.globalAlpha = grainType === 'bone' ? 0.12 : 0.16 + (i % 5) * 0.05;
    actx.lineWidth = lw;
    actx.beginPath();

    const hv = i % 2 === 0 ? '#5c5c5c' : '#a8a8a8';
    hctx.strokeStyle = hv;
    hctx.globalAlpha = grainType === 'bone' ? 0.18 : 0.34;
    hctx.lineWidth = lw;
    hctx.beginPath();

    rctx.strokeStyle = i % 2 === 0 ? '#b8b8b8' : '#585858';
    rctx.globalAlpha = 0.25;
    rctx.lineWidth = lw;
    rctx.beginPath();

    for (let y = 0; y <= size; y += 8) {
      const dx = Math.sin(y * freq + phase) * wave + Math.sin(y * 0.05 + i) * 2.5;
      if (y === 0) { actx.moveTo(x + dx, y); hctx.moveTo(x + dx, y); rctx.moveTo(x + dx, y); }
      else { actx.lineTo(x + dx, y); hctx.lineTo(x + dx, y); rctx.lineTo(x + dx, y); }
    }
    actx.stroke(); hctx.stroke(); rctx.stroke();
  }

  // Cathedral knots
  const knots = grainType === 'bone' ? 0 : grainType === 'oak' || grainType === 'holly' || grainType === 'walnut' ? 4 : 2;
  for (let k = 0; k < knots; k++) {
    const kx = 80 + ((k * 137) % (size - 160));
    const ky = 64 + ((k * 173) % (size - 128));
    const kr = 12 + (k % 3) * 6;
    for (let r = kr; r > 2; r -= 3) {
      actx.strokeStyle = secondaryHex;
      actx.globalAlpha = 0.26;
      actx.lineWidth = 1.6;
      actx.beginPath(); actx.ellipse(kx, ky, r * 0.6, r * 1.7, 0.12, 0, Math.PI * 2); actx.stroke();
      hctx.strokeStyle = '#383838'; hctx.globalAlpha = 0.36; hctx.lineWidth = 1.8;
      hctx.beginPath(); hctx.ellipse(kx, ky, r * 0.6, r * 1.7, 0.12, 0, Math.PI * 2); hctx.stroke();
    }
  }

  // Build tangent-space normal map from height canvas using Sobel filter
  const hData = hctx.getImageData(0, 0, size, size).data;
  const normC = document.createElement('canvas');
  normC.width = size; normC.height = size;
  const nctx = normC.getContext('2d')!;
  const nImg = nctx.createImageData(size, size);
  const strength = grainType === 'bone' ? 1.2 : 2.6;
  const sample = (x: number, y: number) => hData[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const dz = 1.0;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const i = (y * size + x) * 4;
      nImg.data[i] = Math.round((dx * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoC);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = new THREE.CanvasTexture(normC);
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap, roughnessMap };
}

function getCoreVisual(core: string): { color: string; secondary: string } {
  const c = core.toLowerCase();
  if (c.includes('phoenix')) return { color: '#ff9b30', secondary: '#ffe999' };
  if (c.includes('dragon')) return { color: '#ff3848', secondary: '#ff9f43' };
  if (c.includes('unicorn')) return { color: '#e6f2ff', secondary: '#9ed0ff' };
  if (c.includes('thestral')) return { color: '#c4b5fd', secondary: '#f0e7ff' };
  if (c.includes('veela')) return { color: '#7dd3fc', secondary: '#ffffff' };
  return { color: '#f3d780', secondary: '#fff5d1' };
}

function buildVelvetPedestal(disposables: Array<{ dispose: () => void }>): THREE.Group {
  const g = new THREE.Group();

  // Ebony plinth
  const plinthGeo = new THREE.BoxGeometry(5.6, 0.28, 1.55);
  const plinthMat = new THREE.MeshPhysicalMaterial({ color: '#111018', roughness: 0.42, metalness: 0.15, clearcoat: 0.35 });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -1.32;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Brass trim strip
  const trimGeo = new THREE.BoxGeometry(5.66, 0.045, 1.61);
  const brassMat = new THREE.MeshStandardMaterial({ color: '#c9a24b', roughness: 0.24, metalness: 0.92, envMapIntensity: 1.3 });
  const trim = new THREE.Mesh(trimGeo, brassMat);
  trim.position.y = -1.17;
  g.add(trim);

  // Deep dark obsidian-indigo velvet cushion bed
  const cushionGeo = new THREE.BoxGeometry(5.2, 0.14, 1.24);
  const velvetMat = new THREE.MeshPhysicalMaterial({ color: '#100e1c', roughness: 0.96, metalness: 0.02, sheen: 0.45, sheenColor: new THREE.Color('#251d3d') });
  const cushion = new THREE.Mesh(cushionGeo, velvetMat);
  cushion.position.y = -1.11;
  cushion.receiveShadow = true;
  g.add(cushion);

  // Two sculpted antique brass Y-cradle forks
  [-1.5, 1.3].forEach((x) => {
    const stemGeo = new THREE.CylinderGeometry(0.05, 0.08, 0.72, 16);
    const stem = new THREE.Mesh(stemGeo, brassMat);
    stem.position.set(x, -0.78, 0);
    stem.castShadow = true;
    g.add(stem);

    const baseGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.08, 24);
    const base = new THREE.Mesh(baseGeo, brassMat);
    base.position.set(x, -1.04, 0);
    g.add(base);

    const forkGeo = new THREE.TorusGeometry(0.18, 0.032, 12, 24, Math.PI);
    const fork = new THREE.Mesh(forkGeo, brassMat);
    fork.position.set(x, -0.34, 0);
    fork.rotation.z = Math.PI;
    fork.castShadow = true;
    g.add(fork);

    disposables.push(stemGeo, baseGeo, forkGeo);
  });

  disposables.push(plinthGeo, plinthMat, trimGeo, brassMat, cushionGeo, velvetMat);
  return g;
}

function buildWandGroup(wand: WandEntry, glowTex: THREE.CanvasTexture) {
  const { meshConfig: mc } = wand;
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const woodMats: THREE.MeshPhysicalMaterial[] = [];

  const { map, normalMap, roughnessMap } = createWoodPBR(mc.primaryColor, mc.secondaryColor, mc.woodGrainType);
  disposables.push(map, normalMap, roughnessMap);

  const woodMat = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap,
    roughness: Math.max(0.22, mc.roughness),
    metalness: mc.woodGrainType === 'ebony' ? 0.12 : 0.04,
    clearcoat: mc.woodGrainType === 'ebony' || mc.woodGrainType === 'rosewood' ? 0.65 : 0.28,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.05,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: mc.accentColor,
    roughness: 0.36,
    metalness: 0.18,
    clearcoat: 0.35,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: mc.metalColor,
    roughness: 0.2,
    metalness: 0.94,
    envMapIntensity: 1.5,
  });
  woodMats.push(woodMat, accentMat);
  disposables.push(woodMat, accentMat, metalMat);

  const glowColor = mc.runeGlow ?? wand.signatureSpellColor;
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.9,
    roughness: 0.15,
  });
  disposables.push(glowMat);

  const totalLen = 5.4 * mc.lengthScale;
  const half = totalLen / 2;
  const tipPos = new THREE.Vector3(0, half, 0);
  const coreCurvePts: THREE.Vector3[] = [];

  // Core filament helper curve (built alongside shaft so curved wands stay centered)
  if (mc.archetype === 'curved' || mc.curveAmount > 0.09) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const y = -half + t * totalLen;
      const gripBend = Math.pow(Math.max(0, 0.36 - t) / 0.36, 2) * -0.95;
      const bend = Math.sin(t * Math.PI * 1.1) * mc.curveAmount * 2.1 + gripBend;
      const p = new THREE.Vector3(bend, y, Math.sin(t * Math.PI) * 0.1);
      pts.push(p);
      if (t > 0.08 && t < 0.94) coreCurvePts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const segs = 96;
    const radSegs = 24;
    const geo = new THREE.TubeGeometry(curve, segs, 0.15, radSegs, false);
    const pos = geo.attributes.position;
    const center = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const ringIdx = Math.floor(i / (radSegs + 1));
      const t = ringIdx / segs;
      curve.getPointAt(Math.min(1, t), center);
      v.fromBufferAttribute(pos, i).sub(center);
      const ridge = t < 0.32 ? 1 + Math.sin(t * 95) * 0.06 : 1;
      const scale = (t < 0.28 ? 1.55 - t * 0.8 : Math.max(0.28, 1.32 - t * 1.08)) * ridge;
      v.multiplyScalar(scale).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const shaft = new THREE.Mesh(geo, woodMat);
    shaft.castShadow = true;
    group.add(shaft);
    disposables.push(geo);
    tipPos.copy(curve.getPointAt(1));
  } else if (mc.archetype === 'rune-square') {
    // Sirius Black's unmistakable square chamfered rod with etched silver runes
    const geo = new THREE.CylinderGeometry(0.052, 0.2, totalLen, 4, 48);
    const shaft = new THREE.Mesh(geo, woodMat);
    shaft.castShadow = true;
    group.add(shaft);
    disposables.push(geo);
    for (let r = 0; r < 9; r++) {
      const t = 0.08 + r * 0.075;
      const rScale = 0.2 * (1 - t * 0.72);
      const ringGeo = new THREE.TorusGeometry(rScale * 0.94, 0.015, 8, 4);
      const ring = new THREE.Mesh(ringGeo, r % 2 === 0 ? glowMat : metalMat);
      ring.rotation.x = Math.PI / 2;
      ring.rotation.z = Math.PI / 4;
      ring.position.y = -half + t * totalLen;
      group.add(ring);
      disposables.push(ringGeo);
    }
    coreCurvePts.push(new THREE.Vector3(0, -half + 0.5, 0), new THREE.Vector3(0, half - 0.35, 0));
  } else {
    // High-poly Lathe tapered wand shaft
    const lathePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const y = -half + t * totalLen;
      let r = t < 0.28 ? 0.205 - t * 0.07 : 0.18 * (1 - (t - 0.28) / 0.72) + 0.04;
      if (mc.archetype === 'elder') {
        r += Math.pow(Math.abs(Math.sin(t * Math.PI * 6)), 7) * 0.1;
      } else if (mc.archetype === 'turned' || mc.archetype === 'gothic') {
        if (t > 0.23 && t < 0.32) r += 0.055 * Math.sin(((t - 0.23) / 0.09) * Math.PI);
        if (t < 0.07) r += 0.045 * Math.sin((t / 0.07) * Math.PI);
        if (mc.archetype === 'gothic' && t < 0.28) r += Math.sin(t * 140) * 0.018;
      } else if (mc.archetype === 'twisted-bark' && t < 0.34) {
        r += 0.028 * Math.sin(t * 62) + 0.012 * Math.cos(t * 110);
      }
      lathePts.push(new THREE.Vector2(Math.max(0.022, r), y));
    }
    const geo = new THREE.LatheGeometry(lathePts, mc.archetype === 'faceted' ? 6 : 48);
    // Slight organic bark displacement for Harry's Holly wand
    if (mc.archetype === 'twisted-bark') {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = (y + half) / totalLen;
        if (t < 0.34) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const ang = Math.atan2(z, x);
          const bump = 1 + Math.sin(ang * 5 + y * 9) * 0.09 + Math.cos(ang * 3 - y * 14) * 0.06;
          pos.setX(i, x * bump);
          pos.setZ(i, z * bump);
        }
      }
      geo.computeVertexNormals();
    }
    const shaft = new THREE.Mesh(geo, mc.archetype === 'umbrella' ? accentMat : woodMat);
    shaft.castShadow = true;
    group.add(shaft);
    disposables.push(geo);
    coreCurvePts.push(new THREE.Vector3(0, -half + 0.4, 0), new THREE.Vector3(0, half - 0.3, 0));
  }

  // Iconic archetype sculptures
  if (mc.archetype === 'elder') {
    const pitMat = new THREE.MeshStandardMaterial({ color: '#1b140d', roughness: 0.9 });
    disposables.push(pitMat);
    for (let i = 0; i < 6; i++) {
      const t = 0.08 + i * 0.14;
      const y = -half + t * totalLen;
      const rad = 0.25 - i * 0.024;
      const beadGeo = new THREE.SphereGeometry(rad, 28, 20);
      beadGeo.scale(1.06, 0.78, 1.06);
      const bead = new THREE.Mesh(beadGeo, woodMat);
      bead.position.y = y;
      bead.castShadow = true;
      group.add(bead);
      disposables.push(beadGeo);

      // Filigree brass rings flanking each node
      [-0.14, 0.14].forEach((off) => {
        const cGeo = new THREE.TorusGeometry(rad * 0.76, 0.015, 12, 32);
        const col = new THREE.Mesh(cGeo, metalMat);
        col.rotation.x = Math.PI / 2;
        col.position.y = y + off;
        group.add(col);
        disposables.push(cGeo);
      });

      // Signature recessed elderberry rune pits
      const pits = 6;
      for (let p = 0; p < pits; p++) {
        const a = (p / pits) * Math.PI * 2 + i * 0.5;
        const pGeo = new THREE.SphereGeometry(0.032 - i * 0.002, 10, 8);
        const pit = new THREE.Mesh(pGeo, p % 3 === 0 && i < 2 ? glowMat : pitMat);
        pit.position.set(Math.cos(a) * rad * 0.95, y, Math.sin(a) * rad * 0.95);
        group.add(pit);
        disposables.push(pGeo);
      }
    }
  } else if (mc.archetype === 'vine') {
    // Double-helix sculpted ivy relief + veined leaves (Hermione Granger)
    for (let strand = 0; strand < 2; strand++) {
      const vPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 120; i++) {
        const t = i / 120;
        const y = -half + 0.2 + t * (totalLen - 0.55);
        const r = 0.205 * (1 - t * 0.72) + 0.028;
        const a = t * Math.PI * 10 + strand * Math.PI;
        vPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const vCurve = new THREE.CatmullRomCurve3(vPts);
      const vGeo = new THREE.TubeGeometry(vCurve, 160, 0.028, 10, false);
      const vine = new THREE.Mesh(vGeo, accentMat);
      vine.castShadow = true;
      group.add(vine);
      disposables.push(vGeo);

      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.quadraticCurveTo(0.06, 0.06, 0, 0.16);
      leafShape.quadraticCurveTo(-0.06, 0.06, 0, 0);
      const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.012, bevelEnabled: false });
      disposables.push(leafGeo);
      for (let l = 1; l <= 10; l++) {
        const p = vCurve.getPointAt(l / 12);
        const leaf = new THREE.Mesh(leafGeo, accentMat);
        leaf.position.copy(p);
        leaf.lookAt(0, p.y, 0);
        leaf.rotateX(0.9);
        group.add(leaf);
      }
    }
  } else if (mc.archetype === 'bone') {
    // Pale bleached hooked bone claw hilt (Lord Voldemort)
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -half + 0.4, 0),
      new THREE.Vector3(0.08, -half - 0.06, 0),
      new THREE.Vector3(0.38, -half - 0.34, 0),
      new THREE.Vector3(0.24, -half - 0.72, 0),
      new THREE.Vector3(-0.04, -half - 0.62, 0),
    ]);
    const hGeo = new THREE.TubeGeometry(hookCurve, 40, 0.155, 20, false);
    const hook = new THREE.Mesh(hGeo, woodMat);
    hook.castShadow = true;
    group.add(hook);
    disposables.push(hGeo);

    [0.25, 0.85].forEach((offset, idx) => {
      const kGeo = new THREE.SphereGeometry(0.23 - idx * 0.02, 20, 16);
      kGeo.scale(1.12, 0.62, 1.04);
      const k = new THREE.Mesh(kGeo, accentMat);
      k.position.y = -half + offset;
      group.add(k);
      disposables.push(kGeo);
    });
  } else if (mc.archetype === 'serpent-cane') {
    // Gleaming metallic silver sculpted Cobra head + fangs + glowing emerald crystal eyes (Lucius Malfoy)
    const headGeo = new THREE.SphereGeometry(0.29, 32, 24);
    headGeo.scale(1.18, 0.82, 1.55);
    const head = new THREE.Mesh(headGeo, metalMat);
    head.position.set(0, -half - 0.08, 0.12);
    head.castShadow = true;
    group.add(head);

    const snoutGeo = new THREE.ConeGeometry(0.18, 0.34, 16);
    snoutGeo.rotateX(Math.PI / 2);
    const snout = new THREE.Mesh(snoutGeo, metalMat);
    snout.position.set(0, -half - 0.1, 0.56);
    group.add(snout);

    const hoodGeo = new THREE.TorusGeometry(0.32, 0.078, 16, 32, Math.PI * 1.45);
    const hood = new THREE.Mesh(hoodGeo, metalMat);
    hood.position.set(0, -half - 0.02, -0.06);
    hood.rotation.z = -Math.PI * 0.22;
    group.add(hood);

    // Engraved neck collar
    const colGeo = new THREE.CylinderGeometry(0.22, 0.2, 0.22, 24);
    const col = new THREE.Mesh(colGeo, metalMat);
    col.position.y = -half + 0.14;
    group.add(col);

    // Curved fangs
    const fangGeo = new THREE.ConeGeometry(0.032, 0.18, 10);
    const fangL = new THREE.Mesh(fangGeo, metalMat);
    const fangR = new THREE.Mesh(fangGeo, metalMat);
    fangL.position.set(-0.08, -half - 0.24, 0.44);
    fangR.position.set(0.08, -half - 0.24, 0.44);
    fangL.rotation.x = Math.PI;
    fangR.rotation.x = Math.PI;
    group.add(fangL, fangR);

    // Emerald crystal eyes
    const eyeGeo = new THREE.OctahedronGeometry(0.062, 1);
    const eMat = new THREE.MeshStandardMaterial({ color: '#29f08a', emissive: '#1fe07b', emissiveIntensity: 3.0, roughness: 0.1, metalness: 0.2 });
    const eyeL = new THREE.Mesh(eyeGeo, eMat);
    const eyeR = new THREE.Mesh(eyeGeo, eMat);
    eyeL.position.set(-0.17, -half - 0.03, 0.42);
    eyeR.position.set(0.17, -half - 0.03, 0.42);
    group.add(eyeL, eyeR);
    disposables.push(headGeo, snoutGeo, hoodGeo, colGeo, fangGeo, eyeGeo, eMat);
  } else if (mc.archetype === 'spiral') {
    const sPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const t = i / 96;
      const y = -half + 0.18 + t * (totalLen - 0.55);
      const r = 0.195 * (1 - t * 0.72) + 0.024;
      const a = t * Math.PI * 14;
      sPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const sGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts), 120, 0.028, 10, false);
    const spiral = new THREE.Mesh(sGeo, accentMat);
    group.add(spiral);
    disposables.push(sGeo);
  } else if (mc.archetype === 'iron-band') {
    for (let i = 0; i < 6; i++) {
      const bGeo = new THREE.CylinderGeometry(0.22 - i * 0.013, 0.22 - i * 0.013, 0.11, 24);
      const band = new THREE.Mesh(bGeo, metalMat);
      band.position.y = -half + 0.28 + i * 0.36;
      group.add(band);
      disposables.push(bGeo);
    }
  } else if (mc.archetype === 'petal') {
    const pGeo = new THREE.SphereGeometry(0.19, 16, 12);
    pGeo.scale(0.55, 1.65, 0.22);
    disposables.push(pGeo);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(pGeo, accentMat);
      petal.position.set(Math.cos(a) * 0.16, -half + 0.05, Math.sin(a) * 0.16);
      petal.rotation.z = Math.cos(a) * 0.48;
      petal.rotation.x = -Math.sin(a) * 0.48;
      group.add(petal);
    }
  } else if (mc.archetype === 'shell') {
    for (let i = 0; i < 8; i++) {
      const cylGeo = new THREE.CylinderGeometry(0.195 - i * 0.008, 0.2 - i * 0.008, 0.13, 18);
      const ring = new THREE.Mesh(cylGeo, i % 2 === 0 ? accentMat : metalMat);
      ring.position.y = -half + 0.18 + i * 0.22;
      group.add(ring);
      disposables.push(cylGeo);
    }
  } else if (mc.archetype === 'talon') {
    const tGeo = new THREE.ConeGeometry(0.065, 0.54, 12);
    disposables.push(tGeo);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const talon = new THREE.Mesh(tGeo, metalMat);
      talon.position.set(Math.cos(a) * 0.19, -half + 0.16, Math.sin(a) * 0.19);
      talon.rotation.z = -Math.cos(a) * 0.42;
      talon.rotation.x = Math.sin(a) * 0.42;
      group.add(talon);
    }
  } else if (mc.archetype === 'umbrella') {
    const canopyGeo = new THREE.ConeGeometry(0.76, 3.4, 8, 1, false);
    const canopyMat = new THREE.MeshPhysicalMaterial({ color: '#e678a4', roughness: 0.65, sheen: 0.4 });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.y = 0.25;
    canopy.castShadow = true;
    group.add(canopy);
    woodMats.push(canopyMat);

    const trimGeo = new THREE.TorusGeometry(0.74, 0.05, 10, 32);
    const trimMat = new THREE.MeshStandardMaterial({ color: '#a83462', roughness: 0.55 });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -1.43;
    group.add(trim);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.4, 0),
      new THREE.Vector3(0, -2.35, 0),
      new THREE.Vector3(0.32, -2.68, 0),
      new THREE.Vector3(0.6, -2.4, 0),
    ]);
    const hGeo = new THREE.TubeGeometry(handleCurve, 28, 0.115, 16, false);
    const handle = new THREE.Mesh(hGeo, woodMat);
    group.add(handle);

    const ferGeo = new THREE.CylinderGeometry(0.032, 0.085, 0.72, 16);
    const ferrule = new THREE.Mesh(ferGeo, metalMat);
    ferrule.position.y = 2.25;
    group.add(ferrule);
    tipPos.set(0, 2.6, 0);
    disposables.push(canopyGeo, canopyMat, trimGeo, trimMat, hGeo, ferGeo);
  } else if (mc.archetype !== 'curved' && mc.archetype !== 'rune-square') {
    const capGeo = new THREE.SphereGeometry(0.22, 24, 18);
    const cap = new THREE.Mesh(capGeo, mc.archetype === 'gothic' ? metalMat : accentMat);
    cap.position.y = -half + 0.04;
    group.add(cap);
    const colGeo = new THREE.TorusGeometry(0.195, 0.026, 12, 32);
    const col = new THREE.Mesh(colGeo, metalMat);
    col.rotation.x = Math.PI / 2;
    col.position.y = -half + totalLen * 0.27;
    group.add(col);
    disposables.push(capGeo, colGeo);
  }

  // Internal Glowing Core Filament (revealed in Core X-Ray Mode!)
  const cv = getCoreVisual(wand.core);
  const corePts: THREE.Vector3[] = [];
  if (coreCurvePts.length >= 3) {
    const bc = new THREE.CatmullRomCurve3(coreCurvePts);
    for (let i = 0; i <= 48; i++) {
      const p = bc.getPointAt(i / 48);
      corePts.push(new THREE.Vector3(p.x + Math.sin(i * 0.9) * 0.022, p.y, p.z + Math.cos(i * 0.9) * 0.022));
    }
  } else {
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      corePts.push(new THREE.Vector3(Math.sin(t * 28) * 0.024, -half + 0.35 + t * (totalLen - 0.65), Math.cos(t * 28) * 0.024));
    }
  }
  const coreGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(corePts), 72, 0.028, 10, false);
  const coreMat = new THREE.MeshStandardMaterial({
    color: cv.secondary,
    emissive: cv.color,
    emissiveIntensity: 3.4,
    roughness: 0.1,
    transparent: true,
    opacity: 0,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  group.add(coreMesh);
  disposables.push(coreGeo, coreMat);

  // Subtle ambient spell-tip bloom sprite
  const spriteMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: wand.signatureSpellColor,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tipGlow = new THREE.Sprite(spriteMat);
  tipGlow.position.copy(tipPos);
  tipGlow.scale.set(0.65, 0.65, 1);
  group.add(tipGlow);
  disposables.push(spriteMat);

  // Horizontal heroic display angle resting above the velvet cradle
  group.rotation.z = -Math.PI * 0.5;
  group.position.y = 0.02;

  return { group, tipPos, woodMats, coreMat, tipGlow, disposables };
}

export const WandCanvas3D = forwardRef<WandCanvasHandle, Props>(({ wand, autoRotate, xray = false, thumbMode = false }, ref) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const autoRotateRef = useRef(autoRotate);
  const xrayRef = useRef(xray);
  autoRotateRef.current = autoRotate;
  xrayRef.current = xray;

  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    holder: THREE.Group;
    rimLight: THREE.PointLight;
    wandObj: ReturnType<typeof buildWandGroup> | null;
    glowTex: THREE.CanvasTexture;
    sparkPoints: THREE.Points;
    sparkVel: Float32Array;
    sparkLife: { value: number; active: boolean };
    beamMesh: THREE.Mesh;
    beamLife: { value: number };
    targetZoom: number;
    targetRotY: number;
    targetRotX: number;
    rotY: number;
    rotX: number;
    xrayBlend: number;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    castSpell: () => {
      const s = sceneRef.current;
      if (!s || !s.wandObj) return;
      const color = new THREE.Color(wand.signatureSpellColor);
      s.sparkLife.value = 1.0;
      s.sparkLife.active = true;
      (s.sparkPoints.material as THREE.PointsMaterial).color.copy(color);
      (s.beamMesh.material as THREE.MeshBasicMaterial).color.copy(color);
      s.beamLife.value = 1.0;
      s.wandObj.tipGlow.scale.set(2.4, 2.4, 1);

      const worldTip = s.wandObj.tipPos.clone().applyMatrix4(s.wandObj.group.matrixWorld);
      const posAttr = s.sparkPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(i, worldTip.x, worldTip.y, worldTip.z);
        const speed = 0.05 + Math.random() * 0.24;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        s.sparkVel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed + 0.08;
        s.sparkVel[i * 3 + 1] = Math.cos(phi) * speed + 0.02;
        s.sparkVel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      }
      posAttr.needsUpdate = true;
      s.beamMesh.position.copy(worldTip);
      s.beamMesh.lookAt(worldTip.x + 8, worldTip.y + 0.6, worldTip.z);
    },
    zoomBy: (delta: number) => {
      if (sceneRef.current) sceneRef.current.targetZoom = Math.max(3.6, Math.min(10.5, sceneRef.current.targetZoom + delta));
    },
    resetView: () => {
      if (sceneRef.current) {
        const zFit = (thumbMode ? 8.3 : 8.7) + Math.max(0, wand.meshConfig.lengthScale - 0.92) * 4.4;
        sceneRef.current.targetZoom = zFit;
        sceneRef.current.targetRotX = 0.1;
        sceneRef.current.targetRotY = wand.meshConfig.archetype === 'serpent-cane' ? 0.44 : wand.meshConfig.archetype === 'bone' ? 0.42 : 0.14;
      }
    },
  }), [wand, thumbMode]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(thumbMode ? 36 : 38, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 100);
    camera.position.set(0, thumbMode ? 0.55 : 0.78, thumbMode ? 5.9 : 6.4);
    camera.lookAt(0, -0.25, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: thumbMode });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    // PMREM RoomEnvironment HDRI reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Museum Studio Lighting
    const hemi = new THREE.HemisphereLight('#fff3db', '#1b1d33', 0.85);
    const keySpot = new THREE.SpotLight('#ffefd4', 28, 22, Math.PI * 0.34, 0.55, 1.2);
    keySpot.position.set(2.5, 5.5, 4.5);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(1024, 1024);
    const coolFill = new THREE.DirectionalLight('#7ea8ff', 1.1);
    coolFill.position.set(-5, 1.5, 3);
    const rimLight = new THREE.PointLight('#d4af37', 5.5, 18);
    rimLight.position.set(-1.5, 0.2, -3.2);
    scene.add(hemi, keySpot, coolFill, rimLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const holder = new THREE.Group();
    scene.add(holder);

    // Velvet Ollivanders display pedestal (hidden in close-up thumbMode if desired; actually looks super premium in thumbMode too!)
    const pedestal = buildVelvetPedestal(disposables);
    if (!thumbMode) holder.add(pedestal);

    // Ambient dust motes
    const dustCount = 110;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 10;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: '#f3d98c', size: 0.04, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
    const dust = new THREE.Points(dustGeo, dustMat);
    if (!thumbMode) scene.add(dust);
    disposables.push(dustGeo, dustMat);

    // Spell burst particles & beam
    const sparkCount = 120;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = new Float32Array(sparkCount * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const glowTex = createGlowSpriteTexture();
    const sparkMat = new THREE.PointsMaterial({
      map: glowTex,
      color: '#ffe399',
      size: 0.24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparkPoints);

    const beamGeo = new THREE.CylinderGeometry(0.02, 0.14, 10, 12, 1, true);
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
    disposables.push(sparkGeo, sparkMat, beamGeo, beamMat, glowTex);

    const state = {
      scene,
      camera,
      holder,
      rimLight,
      wandObj: null as ReturnType<typeof buildWandGroup> | null,
      glowTex,
      sparkPoints,
      sparkVel,
      sparkLife: { value: 0, active: false },
      beamMesh,
      beamLife: { value: 0 },
      targetZoom: thumbMode ? 8.1 : 8.4,
      targetRotY: thumbMode ? 0.24 : 0.2,
      targetRotX: thumbMode ? 0.08 : 0.1,
      rotY: thumbMode ? 0.24 : 0.2,
      rotX: thumbMode ? 0.08 : 0.1,
      xrayBlend: 0,
    };
    sceneRef.current = state;

    // Damped Orbit Drag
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
      state.targetRotY += (e.clientX - lastX) * 0.01;
      state.targetRotX = Math.max(-0.65, Math.min(0.65, state.targetRotX + (e.clientY - lastY) * 0.008));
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

      if (!dragging && autoRotateRef.current && !thumbMode) {
        state.targetRotY += 0.0038;
      }

      state.rotY += (state.targetRotY - state.rotY) * 0.1;
      state.rotX += (state.targetRotX - state.rotX) * 0.1;
      holder.rotation.y = state.rotY;
      holder.rotation.x = state.rotX;
      camera.position.z += (state.targetZoom - camera.position.z) * 0.1;
      camera.lookAt(0, thumbMode ? 0 : -0.32, 0);

      // Smooth Core X-Ray material blend
      const desiredXray = xrayRef.current ? 1 : 0;
      state.xrayBlend += (desiredXray - state.xrayBlend) * 0.12;
      if (state.wandObj) {
        const xb = state.xrayBlend;
        state.wandObj.woodMats.forEach((m) => {
          m.transparent = xb > 0.02;
          m.opacity = 1 - xb * 0.72;
          m.depthWrite = xb < 0.2;
        });
        state.wandObj.coreMat.opacity = xb;
        state.wandObj.coreMat.emissiveIntensity = 2.6 + Math.sin(t * 5) * 0.8;
        const targetGlow = 0.55 + Math.sin(t * 2.4) * 0.14;
        state.wandObj.tipGlow.scale.x += (targetGlow - state.wandObj.tipGlow.scale.x) * 0.08;
        state.wandObj.tipGlow.scale.y = state.wandObj.tipGlow.scale.x;
      }

      dust.rotation.y = t * 0.02;

      if (state.sparkLife.active) {
        state.sparkLife.value = Math.max(0, state.sparkLife.value - 0.018);
        sparkMat.opacity = state.sparkLife.value;
        const pos = sparkGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          pos.setXYZ(i, pos.getX(i) + sparkVel[i * 3], pos.getY(i) + sparkVel[i * 3 + 1], pos.getZ(i) + sparkVel[i * 3 + 2]);
          sparkVel[i * 3] *= 0.96; sparkVel[i * 3 + 1] *= 0.96; sparkVel[i * 3 + 2] *= 0.96;
        }
        pos.needsUpdate = true;
        if (state.sparkLife.value <= 0) state.sparkLife.active = false;
      }

      if (state.beamLife.value > 0) {
        state.beamLife.value = Math.max(0, state.beamLife.value - 0.036);
        beamMat.opacity = state.beamLife.value * 0.75;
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
      if (state.wandObj) state.wandObj.disposables.forEach((d) => d.dispose());
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [thumbMode]);

  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    if (s.wandObj) {
      s.holder.remove(s.wandObj.group);
      s.wandObj.disposables.forEach((d) => d.dispose());
    }
    const built = buildWandGroup(wand, s.glowTex);
    s.wandObj = built;
    s.holder.add(built.group);
    // Frame entire wand (including long Cobra cane & Voldemort hooked bone grip!) comfortably inside viewport
    const zFit = (thumbMode ? 8.3 : 8.7) + Math.max(0, wand.meshConfig.lengthScale - 0.92) * 4.4;
    s.targetZoom = zFit;
    s.camera.position.z = zFit;
    s.targetRotY = wand.meshConfig.archetype === 'serpent-cane' ? 0.44 : wand.meshConfig.archetype === 'bone' ? 0.42 : 0.18;
    if (thumbMode) s.rotY = s.targetRotY;
    s.rimLight.color.set(wand.signatureSpellColor);
    s.sparkLife.active = false;
    (s.sparkPoints.material as THREE.PointsMaterial).opacity = 0;
    s.beamLife.value = 0;
    (s.beamMesh.material as THREE.MeshBasicMaterial).opacity = 0;
  }, [wand]);

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%', minHeight: thumbMode ? 240 : 440, position: 'relative' }}
      aria-label={`Interactive 3D render of ${wand.name}`}
    />
  );
});

WandCanvas3D.displayName = 'WandCanvas3D';
