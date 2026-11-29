/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import * as THREE from "three";

export interface CameraPreset {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ScienceSceneInstance {
  root: THREE.Group;
  horizonColor: number;
  accentColor: number;
  cameraPresets: CameraPreset[];
  update: (progress01: number, elapsed: number, dt: number) => void;
  dispose: () => void;
}

// Pre-allocated scratch math objects (zero allocations inside update loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _m1 = new THREE.Matrix4();
const _s1 = new THREE.Vector3();
const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
const _euler = new THREE.Euler();

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// ============================================================
// Procedural CanvasTexture Generators (PBR realism, no external CDN)
// ============================================================

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy = 4,
  isColor = true
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAnisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        w * 0.05,
        w * 0.5,
        h * 0.5,
        w * 0.5
      );
      grad.addColorStop(0, "rgba(0,0,0,0.62)");
      grad.addColorStop(0.55, "rgba(0,0,0,0.28)");
      grad.addColorStop(1, "rgba(0,0,0,0.0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    1,
    false
  );
}

function createStrataTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      const bands = [
        "#6b4423",
        "#8c5a32",
        "#b57b42",
        "#5b3a29",
        "#9f6b3b",
        "#734c2c",
        "#c99252",
        "#4d3326",
      ];
      let y = 0;
      bands.forEach((col, i) => {
        const bandH = h / bands.length;
        ctx.fillStyle = col;
        ctx.fillRect(0, y, w, bandH + 2);
        // Subtle wavy strata grain
        ctx.strokeStyle = "rgba(255,235,200,0.12)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const wy = y + bandH * 0.5 + Math.sin(x * 0.03 + i) * 3.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
        y += bandH;
      });
      // Mineral speckles
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle =
          i % 2 === 0 ? "rgba(255,244,214,0.14)" : "rgba(25,14,8,0.16)";
        ctx.fillRect(
          Math.random() * w,
          Math.random() * h,
          1.5 + Math.random() * 2.5,
          1.5
        );
      }
    },
    maxAniso
  );
}

function createIrisTexture(
  baseColor: string,
  accentColor: string,
  maxAniso: number
): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const r = w * 0.48;
      const grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      grad.addColorStop(0, "#0b1120");
      grad.addColorStop(0.28, "#0b1120");
      grad.addColorStop(0.32, accentColor);
      grad.addColorStop(0.68, baseColor);
      grad.addColorStop(0.95, "#111d38");
      grad.addColorStop(1, "#090f20");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Radial iris fibers
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        ctx.strokeStyle =
          i % 3 === 0 ? "rgba(255,255,255,0.22)" : "rgba(186,230,253,0.18)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3);
        ctx.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
        ctx.stroke();
      }
    },
    maxAniso
  );
}

function createLeafCanopyTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#4d7c0f");
      grad.addColorStop(0.5, "#3f6212");
      grad.addColorStop(1, "#365314");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Central midrib
      ctx.strokeStyle = "rgba(190,242,100,0.45)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();

      // Side veins
      ctx.lineWidth = 2.5;
      for (let y = 36; y < h; y += 44) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5, y);
        ctx.quadraticCurveTo(w * 0.25, y - 16, 12, y - 40);
        ctx.moveTo(w * 0.5, y);
        ctx.quadraticCurveTo(w * 0.75, y - 16, w - 12, y - 40);
        ctx.stroke();
      }
      // Subtle chlorophyll mottling
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle =
          i % 2 === 0 ? "rgba(163,230,53,0.08)" : "rgba(20,40,8,0.12)";
        ctx.beginPath();
        ctx.arc(
          Math.random() * w,
          Math.random() * h,
          4 + Math.random() * 14,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    },
    maxAniso
  );
}

function createSnowIceTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const grad = ctx.createRadialGradient(
        w * 0.45,
        h * 0.4,
        10,
        w * 0.5,
        h * 0.5,
        w * 0.65
      );
      grad.addColorStop(0, "#f0f9ff");
      grad.addColorStop(0.6, "#dbeafe");
      grad.addColorStop(1, "#93c5fd");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 420; i++) {
        ctx.fillStyle =
          i % 3 === 0 ? "rgba(255,255,255,0.65)" : "rgba(147,197,253,0.22)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.5, 2.5);
      }
    },
    maxAniso
  );
}

function createLabStageTexture(accentHex: string, maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.5);
      grad.addColorStop(0, "#1e293b");
      grad.addColorStop(0.65, "#111827");
      grad.addColorStop(1, "#090d1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Calibration rings
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2;
      [70, 145, 220].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshairs
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.moveTo(cx, 24);
      ctx.lineTo(cx, h - 24);
      ctx.moveTo(24, cy);
      ctx.lineTo(w - 24, cy);
      ctx.stroke();
      ctx.globalAlpha = 1;
    },
    maxAniso
  );
}

function createSoilTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#3f2e21";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle =
          i % 3 === 0
            ? "rgba(92,64,40,0.45)"
            : i % 3 === 1
            ? "rgba(28,18,12,0.5)"
            : "rgba(130,96,60,0.28)";
        ctx.beginPath();
        ctx.arc(
          Math.random() * w,
          Math.random() * h,
          1.5 + Math.random() * 3.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    },
    maxAniso
  );
}

function addContactShadow(
  parent: THREE.Object3D,
  radius: number,
  yOffset = 0.01,
  shadowTex: THREE.Texture
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = yOffset;
  parent.add(mesh);
  return mesh;
}

function addPlinth(
  parent: THREE.Object3D,
  radius: number,
  topTex: THREE.Texture,
  rimColor: number,
  receiveShadow: boolean
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.07, 0.24, 48);
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x161f36,
    roughness: 0.45,
    metalness: 0.55,
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    roughness: 0.68,
    metalness: 0.14,
  });
  const plinth = new THREE.Mesh(geo, [sideMat, topMat, sideMat]);
  plinth.position.y = -0.12;
  plinth.receiveShadow = receiveShadow;
  parent.add(plinth);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.005, 0.028, 12, 64),
    new THREE.MeshStandardMaterial({
      color: rimColor,
      emissive: rimColor,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.7,
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.01;
  parent.add(ring);
  return plinth;
}

function disposeObjectTree(root: THREE.Object3D, extraTextures: THREE.Texture[]) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>(extraTextures);

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      mats.forEach((m) => {
        materials.add(m);
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) textures.add(std.map);
        if (std.roughnessMap) textures.add(std.roughnessMap);
        if (std.normalMap) textures.add(std.normalMap);
        if (std.alphaMap) textures.add(std.alphaMap);
      });
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

// ============================================================
// 0. EVOLUTION — Fossil Strata & Dino-to-Bird Wing Transformation
// ============================================================
function buildEvolutionScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const strataTex = createStrataTexture(maxAniso);

  // Sculpted layered fossil strata cliff plinth (3 geological tiers)
  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.55, 0.45, 36),
    new THREE.MeshStandardMaterial({ map: strataTex, roughness: 0.86, metalness: 0.05 })
  );
  tier1.position.y = -0.225;
  tier1.receiveShadow = enableShadows;
  root.add(tier1);

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.75, 0.42, 32),
    new THREE.MeshStandardMaterial({ map: strataTex, roughness: 0.82, metalness: 0.06 })
  );
  tier2.position.set(-0.25, 0.16, -0.2);
  tier2.receiveShadow = enableShadows;
  tier2.castShadow = enableShadows;
  root.add(tier2);

  // Embedded glowing amber ammonite fossil disc in the rock
  const fossilGroup = new THREE.Group();
  fossilGroup.position.set(1.45, 0.12, 1.05);
  fossilGroup.rotation.set(-0.25, 0.4, 0.1);
  const fossilMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x92400e,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.25,
  });
  for (let i = 0; i < 4; i++) {
    const spiral = new THREE.Mesh(
      new THREE.TorusGeometry(0.11 + i * 0.075, 0.035, 10, 24, Math.PI * 1.4),
      fossilMat
    );
    spiral.rotation.z = i * 1.1;
    fossilGroup.add(spiral);
  }
  root.add(fossilGroup);

  const contactShadow = addContactShadow(root, 1.2, 0.38, shadowTex);
  contactShadow.position.set(-0.2, 0.38, -0.15);

  // Composite Transforming Organism: Ancient Theropod -> Feathered Avian Glider
  const creature = new THREE.Group();
  creature.position.set(-0.2, 1.08, -0.1);
  root.add(creature);

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x5c6b42,
    roughness: 0.65,
    metalness: 0.08,
  });
  const featherMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0x78350f,
    emissiveIntensity: 0.15,
    roughness: 0.52,
    metalness: 0.1,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.42,
    metalness: 0.12,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.15,
    metalness: 0.3,
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.85, 12, 24), skinMat);
  torso.rotation.z = Math.PI * 0.38;
  torso.castShadow = enableShadows;
  creature.add(torso);

  // Neck + Head + Snout/Beak
  const headGroup = new THREE.Group();
  headGroup.position.set(0.62, 0.42, 0);
  creature.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.48, 16), skinMat);
  neck.position.set(-0.14, -0.14, 0);
  neck.rotation.z = -0.5;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skinMat);
  head.scale.set(1.15, 0.95, 0.9);
  head.castShadow = enableShadows;
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 16), beakMat);
  snout.rotation.z = -Math.PI / 2;
  snout.position.set(0.32, -0.02, 0);
  headGroup.add(snout);

  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 12), featherMat);
  crest.position.set(-0.08, 0.22, 0);
  crest.rotation.z = 0.72;
  headGroup.add(crest);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), eyeMat);
    eye.position.set(0.11, 0.06, side * 0.18);
    headGroup.add(eye);
  });

  // Articulated Tail (reptilian tapering tail -> fanned bird tail feathers)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(-0.62, -0.12, 0);
  creature.add(tailGroup);

  const dinoTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 16), skinMat);
  dinoTail.rotation.z = Math.PI * 0.56;
  dinoTail.position.set(-0.48, -0.06, 0);
  tailGroup.add(dinoTail);

  const tailFan: THREE.Mesh[] = [];
  for (let i = -2; i <= 2; i++) {
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.14), featherMat);
    vane.position.set(-0.46, 0.02, i * 0.08);
    vane.rotation.y = i * 0.18;
    tailGroup.add(vane);
    tailFan.push(vane);
  }

  // Articulated Left & Right Forelimbs -> Feathered Wings (5 primary vanes each)
  const buildWing = (side: 1 | -1) => {
    const wing = new THREE.Group();
    wing.position.set(0.12, 0.14, side * 0.34);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.45, 8, 12), skinMat);
    arm.rotation.x = side * Math.PI * 0.42;
    arm.position.set(0, 0, side * 0.28);
    wing.add(arm);

    const feathers: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.022, 0.72 + i * 0.09),
        featherMat
      );
      f.position.set(0.16 - i * 0.11, 0.01, side * (0.48 + i * 0.07));
      f.rotation.y = side * (-0.12 - i * 0.08);
      f.castShadow = enableShadows;
      wing.add(f);
      feathers.push(f);
    }
    creature.add(wing);
    return { wing, feathers };
  };

  const leftWing = buildWing(1);
  const rightWing = buildWing(-1);

  // Legs
  const legs: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.62, 12), beakMat);
    leg.position.set(-0.08, -0.45, side * 0.22);
    creature.add(leg);
    legs.push(leg);
  });

  // Floating timeline dust motes
  const dustCount = 36;
  const dustMesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.035, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    }),
    dustCount
  );
  root.add(dustMesh);

  const dinoColor = new THREE.Color(0x526b44);
  const avianColor = new THREE.Color(0xd97706);
  const featherEarly = new THREE.Color(0x8c734b);
  const featherLate = new THREE.Color(0xfef08a);

  return {
    root,
    horizonColor: 0x17141f,
    accentColor: 0xf59e0b,
    cameraPresets: [
      { label: "Museum 3/4", position: [4.2, 2.7, 4.6], target: [0, 1.15, 0] },
      { label: "Wing Close-Up", position: [2.2, 2.4, 2.8], target: [0.1, 1.35, 0.2] },
      { label: "Fossil Strata", position: [3.8, 1.1, 3.8], target: [0.5, 0.4, 0.4] },
    ],
    update(progress01: number, elapsed: number) {
      const morph = smoothstep(0.08, 0.88, progress01);
      const flight = smoothstep(0.52, 1.0, progress01);

      // Color morph from reptilian scales to warm golden plumage
      _c1.copy(dinoColor).lerp(avianColor, morph);
      skinMat.color.copy(_c1);
      _c2.copy(featherEarly).lerp(featherLate, morph);
      featherMat.color.copy(_c2);

      // Wing expansion + aerodynamic flapping during avian flight
      const wingScale = lerp(0.18, 1.18, morph);
      const flap = Math.sin(elapsed * 5.2) * (0.08 + flight * 0.42);
      leftWing.wing.rotation.x = -0.35 + morph * 0.35 + flap;
      rightWing.wing.rotation.x = 0.35 - morph * 0.35 - flap;
      leftWing.feathers.forEach((f) => f.scale.set(wingScale, 1, wingScale));
      rightWing.feathers.forEach((f) => f.scale.set(wingScale, 1, wingScale));

      // Tail shifts from heavy dino tail to fanned bird tail
      dinoTail.scale.setScalar(lerp(1.0, 0.2, morph));
      tailFan.forEach((vane) => {
        vane.scale.set(lerp(0.05, 1.15, morph), 1, lerp(0.05, 1.1, morph));
      });

      // Crest rises and beak sharpens
      crest.scale.setScalar(lerp(0.1, 1.15, morph));
      snout.scale.set(lerp(1.25, 0.82, morph), lerp(0.85, 1.25, morph), lerp(1.25, 0.72, morph));

      // Creature rises smoothly into glide above fossil strata
      creature.position.y = 1.05 + flight * 0.95 + Math.sin(elapsed * 2.4) * 0.08 * flight;
      creature.rotation.z = lerp(-0.12, 0.08, morph);
      legs.forEach((leg) => {
        leg.rotation.z = lerp(0, 0.65, flight);
      });

      // Contact shadow softens as bird takes flight
      contactShadow.scale.setScalar(lerp(1.0, 0.68, flight));

      // Orbiting amber timeline motes
      for (let i = 0; i < dustCount; i++) {
        const angle = (i / dustCount) * Math.PI * 2 + elapsed * 0.35;
        const rad = 1.85 + (i % 5) * 0.24;
        const y = 0.2 + ((i * 0.17 + elapsed * 0.22 + progress01 * 0.8) % 2.4);
        _v1.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
        _s1.setScalar(0.6 + 0.5 * Math.sin(elapsed * 3 + i));
        _q1.setFromEuler(_euler.set(elapsed + i, elapsed * 0.7, 0));
        _m1.compose(_v1, _q1, _s1);
        dustMesh.setMatrixAt(i, _m1);
      }
      dustMesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, strataTex]);
    },
  };
}

// ============================================================
// 1. TRAIT — Inherited Parent-to-Offspring Iris Blueprint
// ============================================================
function buildTraitScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const labTex = createLabStageTexture("#3b82f6", maxAniso);
  const parentIrisTex = createIrisTexture("#2563eb", "#fbbf24", maxAniso);
  const offspringIrisTex = createIrisTexture("#38bdf8", "#fde047", maxAniso);

  addPlinth(root, 3.1, labTex, 0x3b82f6, enableShadows);
  addContactShadow(root, 1.05, 0.015, shadowTex);

  // Build composite anatomical eye helper
  const createEyeModel = (
    scale: number,
    irisTex: THREE.Texture,
    initialTint: number
  ) => {
    const group = new THREE.Group();
    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 28, 24),
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.22,
        metalness: 0.05,
      })
    );
    sclera.castShadow = enableShadows;
    group.add(sclera);

    const irisMat = new THREE.MeshStandardMaterial({
      map: irisTex,
      color: initialTint,
      roughness: 0.28,
      metalness: 0.12,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.18,
    });
    const iris = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.06, 32),
      irisMat
    );
    iris.rotation.x = Math.PI / 2;
    iris.position.z = 0.54;
    group.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.075, 24),
      new THREE.MeshStandardMaterial({
        color: 0x020617,
        roughness: 0.08,
        metalness: 0.4,
      })
    );
    pupil.rotation.x = Math.PI / 2;
    pupil.position.z = 0.55;
    group.add(pupil);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.04, 14, 48),
      new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        roughness: 0.3,
        metalness: 0.72,
      })
    );
    group.add(rim);

    group.scale.setScalar(scale);
    return { group, irisMat, pupil };
  };

  // Two Parent Trait Nodes (Elevated Left & Right)
  const parentLeft = createEyeModel(0.72, parentIrisTex, 0x93c5fd);
  parentLeft.group.position.set(-1.65, 2.05, -0.55);
  parentLeft.group.rotation.y = 0.35;
  root.add(parentLeft.group);

  const parentRight = createEyeModel(0.72, parentIrisTex, 0x60a5fa);
  parentRight.group.position.set(1.65, 2.05, -0.55);
  parentRight.group.rotation.y = -0.35;
  root.add(parentRight.group);

  // Center Hero Offspring Eye
  const offspring = createEyeModel(1.18, offspringIrisTex, 0x64748b);
  offspring.group.position.set(0, 1.0, 0.55);
  root.add(offspring.group);

  // Luminous DNA Inheritance Pathways (Left & Right Cubic Curves)
  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, 1.82, -0.35),
    new THREE.Vector3(-1.05, 1.65, 0.12),
    new THREE.Vector3(-0.35, 1.18, 0.48),
  ]);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.55, 1.82, -0.35),
    new THREE.Vector3(1.05, 1.65, 0.12),
    new THREE.Vector3(0.35, 1.18, 0.48),
  ]);

  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.3,
    transparent: true,
    opacity: 0.55,
  });
  root.add(new THREE.Mesh(new THREE.TubeGeometry(curveL, 32, 0.032, 8, false), tubeMat));
  root.add(new THREE.Mesh(new THREE.TubeGeometry(curveR, 32, 0.032, 8, false), tubeMat));

  // Instanced pigment instruction beads traveling from parents -> offspring
  const beadCount = 24;
  const beads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.065, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
    beadCount
  );
  root.add(beads);

  const neutralTint = new THREE.Color(0x64748b);
  const inheritedTint = new THREE.Color(0xe0f2fe);

  return {
    root,
    horizonColor: 0x0f172a,
    accentColor: 0x3b82f6,
    cameraPresets: [
      { label: "Inheritance Arc", position: [0, 2.25, 5.2], target: [0, 1.25, 0] },
      { label: "Offspring Iris", position: [1.1, 1.35, 3.0], target: [0, 1.0, 0.55] },
      { label: "Top Blueprint", position: [0, 4.6, 3.2], target: [0, 1.2, 0] },
    ],
    update(progress01: number, elapsed: number) {
      const inherit = smoothstep(0.28, 0.92, progress01);

      // Gentle breathing float on parent eyes
      parentLeft.group.position.y = 2.05 + Math.sin(elapsed * 2.1) * 0.06;
      parentRight.group.position.y = 2.05 + Math.cos(elapsed * 2.1) * 0.06;

      // Offspring iris lights up with inherited sapphire + golden fleck pattern
      _c1.copy(neutralTint).lerp(inheritedTint, inherit);
      offspring.irisMat.color.copy(_c1);
      offspring.irisMat.emissiveIntensity = lerp(0.05, 0.55, inherit);

      // Subtle living pupil micro-response + gaze
      const pupilScale = 0.88 + 0.14 * Math.sin(elapsed * 2.6);
      offspring.pupil.scale.set(pupilScale, 1, pupilScale);
      offspring.group.rotation.y = Math.sin(elapsed * 1.1) * 0.18;

      // Move genetic pigment packets along parent -> offspring arcs
      for (let i = 0; i < beadCount; i++) {
        const isLeft = i % 2 === 0;
        const curve = isLeft ? curveL : curveR;
        const t = ((i / (beadCount / 2)) + elapsed * 0.38 + progress01 * 0.6) % 1;
        curve.getPoint(t, _v1);
        const pulse = Math.sin(t * Math.PI) * 1.15;
        _s1.setScalar(Math.max(0.15, pulse));
        _q1.identity();
        _m1.compose(_v1, _q1, _s1);
        beads.setMatrixAt(i, _m1);
      }
      beads.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, labTex, parentIrisTex, offspringIrisTex]);
    },
  };
}

// ============================================================
// 2. GENE — Active DNA Gene Transcription Reader
// ============================================================
function buildGeneScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const labTex = createLabStageTexture("#a855f7", maxAniso);

  addPlinth(root, 2.8, labTex, 0xa855f7, enableShadows);
  addContactShadow(root, 1.1, 0.015, shadowTex);

  const helixGroup = new THREE.Group();
  helixGroup.position.y = 0.25;
  root.add(helixGroup);

  const rungCount = 20;
  const rungHeight = 0.175;
  const helixRadius = 0.64;

  const backboneMatA = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    roughness: 0.3,
    metalness: 0.45,
  });
  const backboneMatB = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.3,
    metalness: 0.45,
  });

  interface RungItem {
    group: THREE.Group;
    leftBar: THREE.Mesh;
    rightBar: THREE.Mesh;
    matA: THREE.MeshStandardMaterial;
    matB: THREE.MeshStandardMaterial;
    isGeneSegment: boolean;
    baseY: number;
    baseAngle: number;
  }

  const rungs: RungItem[] = [];
  const basePairColors: [number, number][] = [
    [0xf472b6, 0x34d399],
    [0x60a5fa, 0xfbbf24],
  ];

  for (let i = 0; i < rungCount; i++) {
    const isGene = i >= 7 && i <= 13;
    const g = new THREE.Group();
    const y = i * rungHeight + 0.18;
    const angle = i * 0.42;
    g.position.y = y;
    g.rotation.y = angle;

    const pair = basePairColors[i % 2];
    const matA = new THREE.MeshStandardMaterial({
      color: pair[0],
      emissive: isGene ? 0xf59e0b : 0x000000,
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.2,
    });
    const matB = new THREE.MeshStandardMaterial({
      color: pair[1],
      emissive: isGene ? 0xf59e0b : 0x000000,
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.2,
    });

    const beadL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), backboneMatA);
    beadL.position.x = -helixRadius;
    beadL.castShadow = enableShadows;
    g.add(beadL);

    const beadR = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), backboneMatB);
    beadR.position.x = helixRadius;
    beadR.castShadow = enableShadows;
    g.add(beadR);

    const leftBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, helixRadius * 0.92, 10),
      matA
    );
    leftBar.rotation.z = Math.PI / 2;
    leftBar.position.x = -helixRadius * 0.46;
    g.add(leftBar);

    const rightBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, helixRadius * 0.92, 10),
      matB
    );
    rightBar.rotation.z = Math.PI / 2;
    rightBar.position.x = helixRadius * 0.46;
    g.add(rightBar);

    helixGroup.add(g);
    rungs.push({
      group: g,
      leftBar,
      rightBar,
      matA,
      matB,
      isGeneSegment: isGene,
      baseY: y,
      baseAngle: angle,
    });
  }

  // Composite RNA Polymerase Molecular Reader Ring
  const reader = new THREE.Group();
  const readerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.09, 16, 48),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.72,
    })
  );
  readerRing.rotation.x = Math.PI / 2;
  reader.add(readerRing);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const node = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.18, 8, 12),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        roughness: 0.25,
        metalness: 0.6,
      })
    );
    node.position.set(Math.cos(a) * 0.96, 0, Math.sin(a) * 0.96);
    reader.add(node);
  }
  root.add(reader);

  // Spooling mRNA Recipe Beads emitted when Gene segment is read
  const mrnaCount = 16;
  const mrnaMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.068, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    }),
    mrnaCount
  );
  root.add(mrnaMesh);

  return {
    root,
    horizonColor: 0x151026,
    accentColor: 0xa855f7,
    cameraPresets: [
      { label: "Helix Full View", position: [3.6, 2.35, 4.1], target: [0, 1.85, 0] },
      { label: "Gene Close-Up", position: [2.1, 2.05, 2.3], target: [0.3, 1.95, 0] },
      { label: "Top Molecular", position: [0.2, 5.2, 2.4], target: [0, 1.8, 0] },
    ],
    update(progress01: number, elapsed: number) {
      helixGroup.rotation.y = elapsed * 0.42;

      const scanY = lerp(0.55, 3.1, smoothstep(0.05, 0.85, progress01));
      const highlight = smoothstep(0.25, 0.65, progress01);
      const spool = smoothstep(0.45, 0.98, progress01);

      reader.position.y = scanY;
      reader.rotation.y = -elapsed * 0.9;
      reader.scale.setScalar(0.95 + 0.08 * Math.sin(elapsed * 4));

      // Highlight active Gene Segment rungs and gently open them during transcription
      for (let i = 0; i < rungs.length; i++) {
        const r = rungs[i];
        if (r.isGeneSegment) {
          const glow = highlight * (0.75 + 0.35 * Math.sin(elapsed * 5 + i));
          r.matA.emissiveIntensity = glow;
          r.matB.emissiveIntensity = glow;
          const dist = Math.abs(r.baseY + 0.25 - scanY);
          const openAmt = Math.max(0, 1 - dist / 0.65) * highlight * 0.22;
          r.leftBar.position.x = -helixRadius * 0.46 - openAmt;
          r.rightBar.position.x = helixRadius * 0.46 + openAmt;
        }
      }

      // Spool out golden mRNA recipe strand to the right
      for (let i = 0; i < mrnaCount; i++) {
        const frac = i / (mrnaCount - 1);
        const visible = clamp01((spool * 1.25 - frac) * 3.5);
        const outX = 0.88 + frac * 1.45;
        const outY = scanY + Math.sin(frac * 5.2 - elapsed * 4.5) * 0.24 - frac * 0.35;
        const outZ = Math.cos(frac * 4.2 - elapsed * 3.2) * 0.32;
        _v1.set(outX, outY, outZ);
        _s1.setScalar(visible * (0.75 + 0.3 * Math.sin(elapsed * 6 + i)));
        _q1.identity();
        _m1.compose(_v1, _q1, _s1);
        mrnaMesh.setMatrixAt(i, _m1);
      }
      mrnaMesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, labTex]);
    },
  };
}

// ============================================================
// 3. MUTATION — Spontaneous DNA Typo & Cobalt-Blue Lobster
// ============================================================
function buildMutationScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const labTex = createLabStageTexture("#06b6d4", maxAniso);

  addPlinth(root, 3.2, labTex, 0x06b6d4, enableShadows);
  addContactShadow(root, 1.45, 0.015, shadowTex);

  // Background DNA Strand with one Mutating Base-Pair ("Typo")
  const dnaGroup = new THREE.Group();
  dnaGroup.position.set(-1.35, 0.45, -1.15);
  dnaGroup.rotation.z = -0.18;
  root.add(dnaGroup);

  const normalDnaMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.35,
    metalness: 0.4,
  });
  const typoMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.2,
    roughness: 0.2,
    metalness: 0.3,
  });

  let typoRung: THREE.Mesh | null = null;
  for (let i = 0; i < 11; i++) {
    const g = new THREE.Group();
    g.position.y = i * 0.22;
    g.rotation.y = i * 0.48;
    const isTypo = i === 5;
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.72, 10),
      isTypo ? typoMat : normalDnaMat
    );
    rung.rotation.z = Math.PI / 2;
    if (isTypo) typoRung = rung;
    g.add(rung);

    [-0.38, 0.38].forEach((x) => {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 12, 12),
        isTypo ? typoMat : normalDnaMat
      );
      b.position.x = x;
      g.add(b);
    });
    dnaGroup.add(g);
  }

  // Mutation Pulse Ring
  const pulseRingMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0,
    roughness: 0.2,
  });
  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.04, 12, 48),
    pulseRingMat
  );
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.set(0.15, 0.65, 0.2);
  root.add(pulseRing);

  // Composite 12-part 3D Lobster Hero (grounded on plinth)
  const lobster = new THREE.Group();
  lobster.position.set(0.25, 0.42, 0.28);
  lobster.rotation.y = -0.38;
  root.add(lobster);

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x6b4f3a,
    roughness: 0.28,
    metalness: 0.26,
    emissive: 0x0891b2,
    emissiveIntensity: 0,
  });

  // Carapace
  const carapace = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 12, 24), shellMat);
  carapace.rotation.z = Math.PI / 2;
  carapace.scale.set(1, 1.05, 0.82);
  carapace.castShadow = enableShadows;
  lobster.add(carapace);

  // Segmented Tail (4 overlapping plates + tail fan)
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(0.28 - i * 0.035, 16, 12),
      shellMat
    );
    seg.scale.set(0.85, 0.75, 0.95);
    seg.position.set(-0.52 - i * 0.22, -0.04 - i * 0.03, 0);
    seg.castShadow = enableShadows;
    lobster.add(seg);
  }
  const tailFan = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.56), shellMat);
  tailFan.position.set(-1.38, -0.14, 0);
  lobster.add(tailFan);

  // Articulated Left & Right Claws
  const buildClaw = (side: 1 | -1) => {
    const clawGroup = new THREE.Group();
    clawGroup.position.set(0.55, 0.02, side * 0.28);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 8, 12), shellMat);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = side * -0.45;
    arm.position.set(0.22, 0, side * 0.14);
    clawGroup.add(arm);

    const pincerMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 10, 16), shellMat);
    pincerMain.rotation.z = Math.PI / 2;
    pincerMain.scale.set(1, 1, 0.75);
    pincerMain.position.set(0.62, 0.03, side * 0.32);
    pincerMain.castShadow = enableShadows;
    clawGroup.add(pincerMain);

    const thumb = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 10), shellMat);
    thumb.rotation.z = -Math.PI / 2;
    thumb.rotation.y = side * 0.35;
    thumb.position.set(0.76, 0.03, side * 0.18);
    clawGroup.add(thumb);

    lobster.add(clawGroup);
    return clawGroup;
  };
  const leftClaw = buildClaw(1);
  const rightClaw = buildClaw(-1);

  // Swept Antennae + Stalked Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.1 });
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), eyeMat);
    eye.position.set(0.62, 0.16, side * 0.14);
    lobster.add(eye);

    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.05, 8), shellMat);
    ant.rotation.z = -Math.PI * 0.44;
    ant.rotation.y = side * -0.42;
    ant.position.set(0.95, 0.22, side * 0.38);
    lobster.add(ant);

    // 4 walking legs per side
    for (let l = 0; l < 4; l++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.48, 8), shellMat);
      leg.position.set(0.24 - l * 0.24, -0.22, side * 0.34);
      leg.rotation.x = side * 0.72;
      lobster.add(leg);
    }
  });

  const brownColor = new THREE.Color(0x6b4e38);
  const cobaltBlue = new THREE.Color(0x0284c7);
  const amberTypo = new THREE.Color(0xf59e0b);
  const cyanTypo = new THREE.Color(0x22d3ee);

  return {
    root,
    horizonColor: 0x0b1929,
    accentColor: 0x06b6d4,
    cameraPresets: [
      { label: "DNA + Lobster", position: [3.8, 2.5, 4.3], target: [-0.1, 0.85, 0] },
      { label: "Blue Shell Detail", position: [2.4, 1.5, 2.7], target: [0.3, 0.5, 0.25] },
      { label: "DNA Typo Spark", position: [-0.2, 2.2, 2.1], target: [-1.35, 1.5, -1.15] },
    ],
    update(progress01: number, elapsed: number) {
      dnaGroup.rotation.y = elapsed * 0.55;

      const sparkPhase = smoothstep(0.18, 0.44, progress01);
      const bluePhase = smoothstep(0.38, 0.9, progress01);

      // DNA typo flashes bright cyan
      _c1.copy(amberTypo).lerp(cyanTypo, sparkPhase);
      typoMat.color.copy(_c1);
      typoMat.emissiveIntensity = 0.25 + sparkPhase * (1.2 + 0.5 * Math.sin(elapsed * 12));
      if (typoRung) {
        typoRung.scale.setScalar(1 + sparkPhase * 0.32);
      }

      // Expanding cyan wave across stage
      const wave = smoothstep(0.3, 0.72, progress01);
      pulseRing.scale.setScalar(0.3 + wave * 3.8);
      pulseRingMat.opacity = Math.sin(wave * Math.PI) * 0.85;

      // Lobster shell shifts from earthy brown -> gleaming rare cobalt blue
      _c2.copy(brownColor).lerp(cobaltBlue, bluePhase);
      shellMat.color.copy(_c2);
      shellMat.emissiveIntensity = bluePhase * 0.35;
      shellMat.roughness = lerp(0.45, 0.16, bluePhase);

      // Gentle living claw animation
      leftClaw.rotation.y = Math.sin(elapsed * 2.5) * 0.12;
      rightClaw.rotation.y = -Math.sin(elapsed * 2.5 + 0.8) * 0.12;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, labTex]);
    },
  };
}

// ============================================================
// 4. ADAPTATION — Arctic Polar Bear Insulation & Camouflage
// ============================================================
function buildAdaptationScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const snowTex = createSnowIceTexture(maxAniso);

  addPlinth(root, 3.25, snowTex, 0x10b981, enableShadows);
  addContactShadow(root, 1.35, 0.015, shadowTex);

  // Sculpted Iceberg Shards behind bear
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.18,
    metalness: 0.15,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.15,
  });
  [
    [-1.7, 0.55, -1.2, 0.65, 1.4],
    [1.65, 0.45, -1.35, 0.55, 1.15],
    [-0.65, 0.38, -1.75, 0.5, 0.95],
  ].forEach(([x, y, z, r, h]) => {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), iceMat);
    shard.position.set(x, y, z);
    shard.rotation.y = x;
    shard.castShadow = enableShadows;
    root.add(shard);
  });

  // Composite 10-part Polar Bear
  const bear = new THREE.Group();
  bear.position.set(0, 0.82, 0.15);
  root.add(bear);

  const furMat = new THREE.MeshStandardMaterial({
    color: 0xa89f91,
    roughness: 0.86,
    metalness: 0.02,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.95, 14, 24), furMat);
  body.rotation.z = Math.PI / 2;
  body.castShadow = enableShadows;
  bear.add(body);

  // Warm inner core visible early, then shielded by thick white insulating fur
  const thermalMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.16,
    roughness: 0.3,
  });
  const thermalShield = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 24, 18),
    thermalMat
  );
  thermalShield.scale.set(1.38, 0.92, 0.92);
  thermalShield.position.set(0.1, 0.08, 0);
  bear.add(thermalShield);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), furMat);
  head.position.set(0.86, 0.22, 0);
  head.castShadow = enableShadows;
  bear.add(head);

  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.22, 8, 12), furMat);
  snout.rotation.z = Math.PI / 2;
  snout.position.set(1.14, 0.16, 0);
  bear.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), darkMat);
  nose.position.set(1.3, 0.19, 0);
  bear.add(nose);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), furMat);
    ear.position.set(0.76, 0.46, side * 0.2);
    bear.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), darkMat);
    eye.position.set(1.06, 0.3, side * 0.15);
    bear.add(eye);
  });

  // 4 Sturdy Insulated Paws (grounded at y = 0)
  const legOffsets: [number, number][] = [
    [0.44, 0.26],
    [0.44, -0.26],
    [-0.44, 0.26],
    [-0.44, -0.26],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.72, 14), furMat);
    leg.position.set(lx, -0.46, lz);
    leg.castShadow = enableShadows;
    bear.add(leg);
  });

  // Instanced Swirling Arctic Snowflakes (84 particles)
  const snowCount = 84;
  const snowMesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.042, 0),
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    }),
    snowCount
  );
  root.add(snowMesh);

  const earlyCoat = new THREE.Color(0x94897a);
  const arcticWhite = new THREE.Color(0xf8fafc);

  return {
    root,
    horizonColor: 0x0d1f26,
    accentColor: 0x10b981,
    cameraPresets: [
      { label: "Arctic Habitat", position: [4.2, 2.35, 4.3], target: [0.1, 0.85, 0] },
      { label: "Fur & Shield", position: [2.5, 1.55, 2.7], target: [0.4, 0.9, 0.1] },
      { label: "Glacier Angle", position: [-3.5, 2.4, 3.8], target: [0, 0.85, 0] },
    ],
    update(progress01: number, elapsed: number) {
      const adapt = smoothstep(0.15, 0.88, progress01);

      // Thick insulating coat scales slightly plumper and shifts to camouflaged snow-white
      _c1.copy(earlyCoat).lerp(arcticWhite, adapt);
      furMat.color.copy(_c1);
      body.scale.set(1, lerp(0.92, 1.14, adapt), lerp(0.92, 1.14, adapt));

      // Warm insulating shield blooms smoothly
      thermalMat.opacity = adapt * (0.14 + 0.08 * Math.sin(elapsed * 3.2));
      thermalShield.scale.set(
        lerp(1.15, 1.42, adapt),
        lerp(0.85, 0.98, adapt),
        lerp(0.85, 0.98, adapt)
      );

      // Gentle bear breathing & head scan
      bear.position.y = 0.82 + Math.sin(elapsed * 2.0) * 0.025;
      head.rotation.y = Math.sin(elapsed * 1.2) * 0.14;

      // Swirling snow gusts
      for (let i = 0; i < snowCount; i++) {
        const seed = i * 1.37;
        const x = ((((seed * 2.1 + elapsed * 1.45) % 6.4) + 6.4) % 6.4) - 3.2;
        const y = 3.2 - ((((seed * 1.7 + elapsed * 1.05) % 3.1) + 3.1) % 3.1);
        const z = Math.sin(seed * 3.1 + elapsed * 0.8) * 2.6;
        _v1.set(x, y, z);
        _s1.setScalar(0.6 + (i % 4) * 0.22);
        _q1.setFromEuler(_euler.set(elapsed + i, elapsed * 1.4, 0));
        _m1.compose(_v1, _q1, _s1);
        snowMesh.setMatrixAt(i, _m1);
      }
      snowMesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, snowTex]);
    },
  };
}

// ============================================================
// 5. VARIATION — Galápagos Finch Population Variety (5 Same-Species Birds)
// ============================================================
function buildVariationScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const strataTex = createStrataTexture(maxAniso);

  addPlinth(root, 3.35, strataTex, 0xf97316, enableShadows);

  // Five finches of the SAME species showing natural variation in beak shape, size & feather shade
  const finchSpecs = [
    { x: -2.0, z: 0.45, scale: 0.84, beakLen: 0.44, beakRad: 0.065, color: 0xb45309 }, // Slender insect beak
    { x: -1.0, z: -0.2, scale: 0.94, beakLen: 0.36, beakRad: 0.1, color: 0x92400e },   // Medium omnivore
    { x: 0.0, z: 0.35, scale: 1.12, beakLen: 0.32, beakRad: 0.17, color: 0x78350f },   // Deep stout seed-crusher
    { x: 1.05, z: -0.18, scale: 0.98, beakLen: 0.42, beakRad: 0.115, color: 0xc2410c }, // Curved cactus probe
    { x: 2.05, z: 0.42, scale: 0.9, beakLen: 0.28, beakRad: 0.14, color: 0xa16207 },   // Wide bud nibbler
  ];

  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.38,
    metalness: 0.15,
  });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x090d1a, roughness: 0.1 });

  const finches: { group: THREE.Group; baseScale: number; ring: THREE.Mesh }[] = [];

  finchSpecs.forEach((spec, idx) => {
    const perch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.24 + (idx % 2) * 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
    );
    perch.position.set(spec.x, 0.12, spec.z);
    perch.receiveShadow = enableShadows;
    root.add(perch);

    const sShadow = addContactShadow(root, 0.42, 0.25 + (idx % 2) * 0.14, shadowTex);
    sShadow.position.set(spec.x, 0.245 + (idx % 2) * 0.14, spec.z);

    const g = new THREE.Group();
    g.position.set(spec.x, 0.62 + (idx % 2) * 0.14, spec.z);
    g.rotation.y = (idx - 2) * -0.18;

    const featherMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      roughness: 0.62,
      metalness: 0.08,
    });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), featherMat);
    body.scale.set(1.15, 0.92, 0.88);
    body.castShadow = enableShadows;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), featherMat);
    head.position.set(0.2, 0.28, 0);
    g.add(head);

    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(spec.beakRad, spec.beakLen, 14),
      beakMat
    );
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.36 + spec.beakLen * 0.35, 0.28, 0);
    g.add(beak);

    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), featherMat);
    wing.scale.set(1.2, 0.65, 0.35);
    wing.position.set(-0.04, 0.02, 0.22);
    g.add(wing);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.18), featherMat);
    tail.position.set(-0.42, -0.06, 0);
    tail.rotation.z = -0.35;
    g.add(tail);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), eyeMat);
      eye.position.set(0.3, 0.34, side * 0.14);
      g.add(eye);
    });

    // Selection highlight ring beneath each finch
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.028, 10, 32),
      new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        emissive: 0xf97316,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.25,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.35;
    g.add(ring);

    g.scale.setScalar(spec.scale);
    root.add(g);
    finches.push({ group: g, baseScale: spec.scale, ring });
  });

  return {
    root,
    horizonColor: 0x1d1510,
    accentColor: 0xf97316,
    cameraPresets: [
      { label: "Flock Lineup", position: [0.2, 2.25, 5.25], target: [0, 0.85, 0] },
      { label: "Beak Variety", position: [2.4, 1.4, 3.2], target: [0.2, 0.85, 0.1] },
      { label: "Island Overview", position: [0, 4.4, 4.2], target: [0, 0.7, 0] },
    ],
    update(progress01: number, elapsed: number) {
      const focusIndex = progress01 * finches.length;
      finches.forEach((f, idx) => {
        const dist = Math.abs(focusIndex - (idx + 0.5));
        const active = Math.max(0, 1 - dist * 1.15);
        const hop = Math.abs(Math.sin(elapsed * 3.4 + idx)) * 0.08 * (0.4 + active);
        f.group.position.y = 0.62 + (idx % 2) * 0.14 + hop + active * 0.16;
        f.group.scale.setScalar(f.baseScale * (1 + active * 0.14));
        const mat = f.ring.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.2 + active * 0.8;
      });
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, strataTex]);
    },
  };
}

// ============================================================
// 6. NATURAL SELECTION — Canopy Beetles & Gliding Predator Hawk
// ============================================================
function buildNaturalSelectionScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const leafTex = createLeafCanopyTexture(maxAniso);

  // Broad curved woodland canopy leaf stage
  const leafMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(3.15, 3.25, 0.18, 40),
    new THREE.MeshStandardMaterial({
      map: leafTex,
      roughness: 0.68,
      metalness: 0.05,
    })
  );
  leafMesh.position.y = -0.09;
  leafMesh.receiveShadow = enableShadows;
  root.add(leafMesh);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.032, 12, 64),
    new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      emissive: 0x4d7c0f,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    })
  );
  rim.rotation.x = Math.PI / 2;
  root.add(rim);

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.24,
    metalness: 0.22,
  });
  const greenMat = new THREE.MeshStandardMaterial({
    color: 0x65a30d,
    roughness: 0.32,
    metalness: 0.14,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });

  const createBeetle = (isGreen: boolean, x: number, z: number, rotY: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 12),
      isGreen ? greenMat : redMat
    );
    shell.scale.set(1.25, 0.68, 0.92);
    shell.castShadow = enableShadows;
    g.add(shell);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), darkMat);
    head.position.set(0.28, -0.02, 0);
    g.add(head);

    root.add(g);
    return g;
  };

  // 5 bright red beetles (spotted by predator)
  const redBeetles = [
    createBeetle(false, -1.35, 0.65, 0.5),
    createBeetle(false, 0.45, 1.25, -0.8),
    createBeetle(false, 1.45, -0.35, 2.1),
    createBeetle(false, -0.45, -1.15, 1.3),
    createBeetle(false, 0.15, 0.12, -0.2),
  ];

  // 4 original camouflaged green beetles (survive!)
  const greenSurvivors = [
    createBeetle(true, -1.45, -0.7, 0.3),
    createBeetle(true, 1.25, 0.92, -1.1),
    createBeetle(true, -0.6, 1.35, 0.9),
    createBeetle(true, 0.85, -1.25, 2.5),
  ];

  // 5 next-generation baby green beetles (reproduce after red beetles vanish!)
  const babyGreen = [
    createBeetle(true, -0.95, 0.1, -0.5),
    createBeetle(true, 0.6, 0.45, 1.4),
    createBeetle(true, -0.15, -0.55, 0.2),
    createBeetle(true, 1.65, 0.25, 2.7),
    createBeetle(true, -1.15, 1.05, -1.3),
  ];

  // Gliding Predator Hawk Overhead
  const hawk = new THREE.Group();
  const hawkMat = new THREE.MeshStandardMaterial({
    color: 0x3f2e21,
    roughness: 0.62,
    metalness: 0.08,
  });
  const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.72, 8, 14), hawkMat);
  hBody.rotation.z = Math.PI / 2;
  hawk.add(hBody);

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 1.25), hawkMat);
    wing.position.set(0.05, 0.04, side * 0.62);
    wing.rotation.y = side * -0.22;
    wing.castShadow = enableShadows;
    hawk.add(wing);
  });
  hawk.position.set(-4.0, 2.35, 0);
  root.add(hawk);

  return {
    root,
    horizonColor: 0x0e1d12,
    accentColor: 0x84cc16,
    cameraPresets: [
      { label: "Canopy Overview", position: [0.3, 3.6, 4.4], target: [0, 0.35, 0] },
      { label: "Leaf Camouflage", position: [2.8, 1.8, 2.9], target: [0, 0.2, 0.2] },
      { label: "Predator View", position: [-2.8, 3.8, 3.4], target: [0, 0.4, 0] },
    ],
    update(progress01: number, elapsed: number) {
      // Predator hawk glides cleanly across the canopy during p = 0.1 .. 0.65
      const swoop = smoothstep(0.06, 0.68, progress01);
      hawk.position.x = lerp(-4.2, 4.2, swoop);
      hawk.position.y = 2.35 - Math.sin(swoop * Math.PI) * 0.78;
      hawk.position.z = Math.sin(swoop * Math.PI * 2) * 0.75;
      hawk.rotation.x = Math.sin(elapsed * 5) * 0.14;

      // Red beetles disappear as predator passes over
      redBeetles.forEach((b, idx) => {
        const threshold = 0.16 + idx * 0.09;
        const remain = 1 - smoothstep(threshold, threshold + 0.11, progress01);
        b.scale.setScalar(Math.max(0.001, remain));
        b.position.y = 0.14 + (1 - remain) * 0.85;
      });

      // Green survivors gently wiggle safely on the green leaf
      greenSurvivors.forEach((b, idx) => {
        b.rotation.y += Math.sin(elapsed * 2 + idx) * 0.002;
      });

      // Next-generation green beetles sprout and multiply in phase 3
      const repro = smoothstep(0.56, 0.96, progress01);
      babyGreen.forEach((b, idx) => {
        const local = smoothstep(idx * 0.12, idx * 0.12 + 0.42, repro);
        b.scale.setScalar(Math.max(0.001, local * 0.88));
      });
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, leafTex]);
    },
  };
}

// ============================================================
// 7. ARTIFICIAL SELECTION — Wolf-to-Companion-Dog Transformation
// ============================================================
function buildArtificialSelectionScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const labTex = createLabStageTexture("#ef4444", maxAniso);

  addPlinth(root, 3.1, labTex, 0xef4444, enableShadows);
  addContactShadow(root, 1.25, 0.015, shadowTex);

  // Golden Human-Selection Calibration Rings
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.75,
    transparent: true,
    opacity: 0.72,
  });
  const selRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.028, 12, 64), ringMat);
  selRing1.rotation.x = Math.PI / 2;
  root.add(selRing1);

  const selRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.022, 12, 64), ringMat);
  selRing2.rotation.x = Math.PI / 2;
  root.add(selRing2);

  // Composite Articulated Canine (Wild Wolf -> Friendly Companion Dog)
  const canine = new THREE.Group();
  canine.position.set(0, 0.78, 0);
  root.add(canine);

  const coatMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.76,
    metalness: 0.05,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.92, 12, 20), coatMat);
  torso.rotation.z = Math.PI / 2;
  torso.castShadow = enableShadows;
  canine.add(torso);

  const headGroup = new THREE.Group();
  headGroup.position.set(0.68, 0.36, 0);
  canine.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 16), coatMat);
  skull.castShadow = enableShadows;
  headGroup.add(skull);

  const muzzle = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 8, 12), coatMat);
  muzzle.rotation.z = Math.PI / 2;
  muzzle.position.set(0.28, -0.04, 0);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), darkMat);
  nose.position.set(0.46, -0.02, 0);
  headGroup.add(nose);

  const ears: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.32, 12), coatMat);
    ear.position.set(-0.02, 0.32, side * 0.16);
    headGroup.add(ear);
    ears.push(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), darkMat);
    eye.position.set(0.18, 0.08, side * 0.15);
    headGroup.add(eye);
  });

  // Companion Red Collar + Gold Heart Tag (appears as human domestication progresses)
  const collarGroup = new THREE.Group();
  collarGroup.position.set(0.48, 0.16, 0);
  collarGroup.rotation.z = -0.58;
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.055, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  collar.rotation.y = Math.PI / 2;
  collarGroup.add(collar);

  const tag = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.03, 18),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.85,
    })
  );
  tag.rotation.z = Math.PI / 2;
  tag.position.set(0.04, -0.26, 0);
  collarGroup.add(tag);
  canine.add(collarGroup);

  // Articulated Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.62, 0.08, 0);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.58, 8, 12), coatMat);
  tail.rotation.z = Math.PI * 0.36;
  tail.position.set(-0.24, 0.16, 0);
  tailPivot.add(tail);
  canine.add(tailPivot);

  // 4 Legs
  const legs: THREE.Mesh[] = [];
  [
    [0.42, 0.2],
    [0.42, -0.2],
    [-0.42, 0.2],
    [-0.42, -0.2],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.72, 12), coatMat);
    leg.position.set(lx, -0.44, lz);
    leg.castShadow = enableShadows;
    canine.add(leg);
    legs.push(leg);
  });

  const wolfGrey = new THREE.Color(0x64748b);
  const goldenDog = new THREE.Color(0xe6b672);

  return {
    root,
    horizonColor: 0x1f1215,
    accentColor: 0xef4444,
    cameraPresets: [
      { label: "Studio Profile", position: [3.7, 2.15, 4.1], target: [0.05, 0.85, 0] },
      { label: "Collar & Face", position: [2.3, 1.5, 2.3], target: [0.55, 1.0, 0] },
      { label: "Selection Rings", position: [-3.2, 2.8, 3.6], target: [0, 0.85, 0] },
    ],
    update(progress01: number, elapsed: number) {
      const tame = smoothstep(0.12, 0.88, progress01);

      // Coat warms from wild slate-grey wolf to warm golden companion dog
      _c1.copy(wolfGrey).lerp(goldenDog, tame);
      coatMat.color.copy(_c1);

      // Ears soften and fold gently outward
      ears[0].rotation.x = lerp(0.05, -0.72, tame);
      ears[1].rotation.x = lerp(-0.05, 0.72, tame);

      // Snout becomes slightly shorter & friendlier
      muzzle.scale.set(1, lerp(1.15, 0.75, tame), 1);

      // Tail lifts and wags happily as companion dog forms
      tailPivot.rotation.z = lerp(-0.45, 0.42, tame);
      tailPivot.rotation.y = Math.sin(elapsed * (3 + tame * 8)) * (0.06 + tame * 0.34);

      // Collar + gold tag materialize cleanly
      collarGroup.scale.setScalar(Math.max(0.001, smoothstep(0.42, 0.82, progress01)));

      // Legs adjust slightly shorter/friendlier proportions
      canine.position.y = lerp(0.84, 0.76, tame);

      // Human selection scan rings sweep vertically
      selRing1.position.y = 0.25 + ((elapsed * 0.55) % 1.45);
      selRing2.position.y = 0.25 + (((elapsed * 0.55) + 0.72) % 1.45);
      ringMat.opacity = 0.25 + Math.sin(progress01 * Math.PI) * 0.65;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, labTex]);
    },
  };
}

// ============================================================
// 8. SELECTIVE BREEDING — Two Prize Parent Corn Stalks -> Super Hybrid
// ============================================================
function buildSelectiveBreedingScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const soilTex = createSoilTexture(maxAniso);

  addPlinth(root, 3.25, soilTex, 0xeab308, enableShadows);

  const stalkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const huskMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.58 });
  const cobMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.32,
    metalness: 0.12,
  });

  // Helper for parent corn stalk
  const createParentStalk = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, -0.35);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.05, 12), stalkMat);
    stem.position.y = 1.02;
    stem.castShadow = enableShadows;
    g.add(stem);

    // Tassel crown
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 10), cobMat);
    tassel.position.y = 2.18;
    g.add(tassel);

    // Leaves
    [-1, 1].forEach((side) => {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.18), huskMat);
      leaf.position.set(side * 0.32, 0.88, 0);
      leaf.rotation.z = side * -0.45;
      g.add(leaf);
    });

    // Modest parent ear of corn
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 10, 14), cobMat);
    ear.position.set(x > 0 ? -0.18 : 0.18, 1.15, 0.12);
    ear.rotation.z = x > 0 ? 0.32 : -0.32;
    g.add(ear);

    root.add(g);
    return g;
  };

  createParentStalk(-1.85);
  createParentStalk(1.85);

  // Center Hybrid Offspring Stalk + Plump Instanced-Kernel Prize Corn Cob
  const hybrid = new THREE.Group();
  hybrid.position.set(0, 0, 0.42);
  root.add(hybrid);

  const hybridStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 1.55, 14),
    stalkMat
  );
  hybridStem.position.y = 0.78;
  hybridStem.castShadow = enableShadows;
  hybrid.add(hybridStem);

  const cobCore = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.78, 14, 24),
    cobMat
  );
  cobCore.position.y = 1.55;
  cobCore.castShadow = enableShadows;
  hybrid.add(cobCore);

  // Instanced plump golden kernels around the prize cob (72 kernels)
  const kernelCount = 72;
  const kernelMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.068, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xca8a04,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.15,
    }),
    kernelCount
  );
  for (let i = 0; i < kernelCount; i++) {
    const row = Math.floor(i / 12);
    const col = i % 12;
    const angle = (col / 12) * Math.PI * 2 + row * 0.25;
    const y = 1.22 + row * 0.135;
    const rad = 0.285 - Math.abs(row - 2.5) * 0.015;
    _v1.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
    _s1.set(1, 0.9, 1);
    _q1.identity();
    _m1.compose(_v1, _q1, _s1);
    kernelMesh.setMatrixAt(i, _m1);
  }
  kernelMesh.instanceMatrix.needsUpdate = true;
  hybrid.add(kernelMesh);

  // Peeling emerald husks wrapping the prize cob
  const husks: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const hPivot = new THREE.Group();
    hPivot.position.set(Math.cos(a) * 0.24, 1.05, Math.sin(a) * 0.24);
    hPivot.rotation.y = -a;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, 0.34), huskMat);
    blade.position.y = 0.45;
    hPivot.add(blade);
    hybrid.add(hPivot);
    husks.push(blade);
  }

  // Guided Cross-Pollination Pollen Grains (InstancedMesh of 36 golden grains)
  const pollenCount = 36;
  const pollenMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xeab308,
      emissiveIntensity: 1.1,
      roughness: 0.3,
    }),
    pollenCount
  );
  root.add(pollenMesh);

  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.85, 2.25, -0.35),
    new THREE.Vector3(-0.92, 2.75, 0.05),
    new THREE.Vector3(0, 1.75, 0.42),
  ]);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.85, 2.25, -0.35),
    new THREE.Vector3(0.92, 2.75, 0.05),
    new THREE.Vector3(0, 1.75, 0.42),
  ]);

  return {
    root,
    horizonColor: 0x1c180e,
    accentColor: 0xeab308,
    cameraPresets: [
      { label: "Greenhouse Trio", position: [0.2, 2.45, 5.4], target: [0, 1.35, 0] },
      { label: "Prize Hybrid Cob", position: [2.1, 1.9, 2.6], target: [0, 1.5, 0.4] },
      { label: "Pollen Transfer", position: [0, 4.1, 3.8], target: [0, 1.8, 0] },
    ],
    update(progress01: number, elapsed: number) {
      const growth = smoothstep(0.32, 0.94, progress01);
      const peel = smoothstep(0.55, 0.98, progress01);

      // Hybrid surges taller & fuller
      hybrid.scale.setScalar(lerp(0.28, 1.12, growth));
      hybrid.rotation.y = elapsed * 0.28;

      // Husks peel gracefully outward to reveal golden kernels
      husks.forEach((blade) => {
        if (blade.parent) {
          blade.parent.rotation.z = lerp(-0.18, -0.78, peel);
        }
      });

      // Guided golden pollen drifting from both parents to the center hybrid
      for (let i = 0; i < pollenCount; i++) {
        const curve = i % 2 === 0 ? curveL : curveR;
        const t = ((i / (pollenCount / 2)) + elapsed * 0.34 + progress01 * 0.5) % 1;
        curve.getPoint(t, _v1);
        _v1.y += Math.sin(elapsed * 4 + i) * 0.06;
        _s1.setScalar(Math.sin(t * Math.PI) * 1.15);
        _q1.identity();
        _m1.compose(_v1, _q1, _s1);
        pollenMesh.setMatrixAt(i, _m1);
      }
      pollenMesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, soilTex]);
    },
  };
}

// ============================================================
// 9. GENETIC ENGINEERING — CRISPR Plasmid Direct Lab Splicing
// ============================================================
function buildGeneticEngineeringScene(
  maxAniso: number,
  enableShadows: boolean
): ScienceSceneInstance {
  const root = new THREE.Group();
  const shadowTex = createContactShadowTexture();
  const labTex = createLabStageTexture("#ec4899", maxAniso);

  addPlinth(root, 3.15, labTex, 0xec4899, enableShadows);
  addContactShadow(root, 1.5, 0.015, shadowTex);

  // Subtle laboratory petri dish rim on stage
  const dishRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.055, 14, 64),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.8,
      transparent: true,
      opacity: 0.52,
    })
  );
  dishRim.rotation.x = Math.PI / 2;
  dishRim.position.y = 0.08;
  root.add(dishRim);

  // Circular Bacterial DNA Plasmid Ring (Main arc + open splice gap)
  const plasmidGroup = new THREE.Group();
  plasmidGroup.position.set(0, 1.48, 0);
  plasmidGroup.rotation.x = 0.28;
  root.add(plasmidGroup);

  const plasmidMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.45,
  });

  // Main 300-degree ring leaving a 60-degree editing gap at top (+Y)
  const mainArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.095, 18, 64, Math.PI * 1.66),
    plasmidMat
  );
  mainArc.rotation.z = Math.PI * 0.67;
  mainArc.castShadow = enableShadows;
  plasmidGroup.add(mainArc);

  // Base-pair studs along the main ring
  const studMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
    metalness: 0.4,
  });
  for (let i = 0; i < 18; i++) {
    const a = Math.PI * 0.72 + (i / 17) * Math.PI * 1.56;
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), studMat);
    stud.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    stud.rotation.z = a + Math.PI / 2;
    plasmidGroup.add(stud);
  }

  // Luminous Beneficial Gene Insert Arc (slides smoothly into the cut gap!)
  const insertGroup = new THREE.Group();
  const insertMat = new THREE.MeshStandardMaterial({
    color: 0xec4899,
    emissive: 0xf472b6,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.35,
  });
  const insertArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.115, 18, 28, Math.PI * 0.32),
    insertMat
  );
  insertArc.rotation.z = Math.PI * 0.34;
  insertGroup.add(insertArc);

  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.38 + (i / 3) * Math.PI * 0.24;
    const rung = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.0,
        roughness: 0.2,
      })
    );
    rung.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    insertGroup.add(rung);
  }
  plasmidGroup.add(insertGroup);

  // Precision CRISPR Molecular Caliper / Lab Tool
  const toolGroup = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.88,
  });
  const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.14), metalMat);
  bladeL.position.set(-0.24, 0.35, 0);
  bladeL.rotation.z = -0.25;
  toolGroup.add(bladeL);

  const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.14), metalMat);
  bladeR.position.set(0.24, 0.35, 0);
  bladeR.rotation.z = 0.25;
  toolGroup.add(bladeR);

  const emitter = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })
  );
  emitter.position.y = 0.72;
  toolGroup.add(emitter);
  plasmidGroup.add(toolGroup);

  const startRingColor = new THREE.Color(0x60a5fa);
  const engineeredRingColor = new THREE.Color(0x34d399);

  return {
    root,
    horizonColor: 0x1b1022,
    accentColor: 0xec4899,
    cameraPresets: [
      { label: "Lab Plasmid", position: [0.3, 2.35, 4.6], target: [0, 1.48, 0] },
      { label: "Splice Point", position: [1.4, 2.55, 2.7], target: [0, 2.15, 0] },
      { label: "Petri Dish View", position: [3.2, 3.4, 3.2], target: [0, 1.2, 0] },
    ],
    update(progress01: number, elapsed: number) {
      const cutPhase = smoothstep(0.08, 0.36, progress01);
      const splicePhase = smoothstep(0.38, 0.78, progress01);
      const sealedPhase = smoothstep(0.76, 0.98, progress01);

      // Gentle scientific hover
      plasmidGroup.position.y = 1.48 + Math.sin(elapsed * 2.0) * 0.06;
      plasmidGroup.rotation.y = Math.sin(elapsed * 0.75) * 0.32;

      // Precision tool descends to cut, then withdraws as new gene locks in
      const toolRetract = smoothstep(0.45, 0.72, progress01);
      toolGroup.position.y = lerp(2.55, 1.32, cutPhase) + toolRetract * 1.45;
      bladeL.rotation.z = lerp(-0.35, -0.08, cutPhase);
      bladeR.rotation.z = lerp(0.35, 0.08, cutPhase);

      // Luminous beneficial gene slides smoothly from above into the plasmid gap
      insertGroup.position.y = lerp(1.55, 0.0, splicePhase);
      insertGroup.position.z = lerp(0.55, 0.0, splicePhase);

      // Once spliced, engineered bioluminescent wave illuminates the full plasmid!
      _c1.copy(startRingColor).lerp(engineeredRingColor, sealedPhase);
      plasmidMat.color.copy(_c1);
      plasmidMat.emissive.copy(_c1);
      plasmidMat.emissiveIntensity = lerp(0.28, 0.78, sealedPhase);
      insertMat.emissiveIntensity = 0.85 + sealedPhase * 0.65;
    },
    dispose() {
      disposeObjectTree(root, [shadowTex, labTex]);
    },
  };
}

// ============================================================
// Public Factory for All 10 Vocabulary Cutscenes
// ============================================================
export function buildScienceScene(
  vocabId: number,
  maxAnisotropy: number,
  enableShadows: boolean
): ScienceSceneInstance {
  switch (vocabId) {
    case 0:
      return buildEvolutionScene(maxAnisotropy, enableShadows);
    case 1:
      return buildTraitScene(maxAnisotropy, enableShadows);
    case 2:
      return buildGeneScene(maxAnisotropy, enableShadows);
    case 3:
      return buildMutationScene(maxAnisotropy, enableShadows);
    case 4:
      return buildAdaptationScene(maxAnisotropy, enableShadows);
    case 5:
      return buildVariationScene(maxAnisotropy, enableShadows);
    case 6:
      return buildNaturalSelectionScene(maxAnisotropy, enableShadows);
    case 7:
      return buildArtificialSelectionScene(maxAnisotropy, enableShadows);
    case 8:
      return buildSelectiveBreedingScene(maxAnisotropy, enableShadows);
    case 9:
    default:
      return buildGeneticEngineeringScene(maxAnisotropy, enableShadows);
  }
}
