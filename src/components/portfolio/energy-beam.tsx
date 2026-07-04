"use client";

/**
 * Scroll-following Three.js energy beam shaped like a REALISTIC cursive
 * "shivam" signature, drawn HORIZONTALLY across the center of the viewport.
 *
 * The signature is authored as a single continuous, flowing cursive stroke
 * (connected letters + a separate i-dot + a trailing flourish). It is sampled
 * into 3D points and laid out horizontally (writing direction → world X).
 *
 * As you scroll, a bright energy orb travels along the signature left → right.
 * The "lit" portion of the signature grows from the start to the orb — the
 * name literally writes itself in glowing white light. The orb leaks white
 * particles and, as it crosses each section boundary, fires a flaring pulse
 * ring + particle burst. The i-dot lights up the moment the orb passes it.
 *
 * Monochrome (white/silver) to match the premium black & white theme.
 * Desktop-only (>= 768px) and disabled for prefers-reduced-motion.
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SECTION_IDS = ["home", "projects", "testimonials", "about", "contact"];
const NODE_COUNT = SECTION_IDS.length;
const PARTICLE_COUNT = 380;
const SAMPLE_N = 220;
const XSPAN = 6.0; // signature half-width in world units
const HEIGHT_AMP = 0.62; // signature half-height in world units

/**
 * A single continuous, flowing cursive stroke for "shivam" (horizontal).
 * Baseline y≈100, x-height y≈58, ascender y≈34. Flourish swoosh at the end.
 * The i-dot is rendered separately (see `iDot`).
 */
const SHIVAM_PATH =
  // s: open spiral
  "M 30 70 " +
  "C 10 70 6 48 26 46 " +
  "C 48 44 46 76 28 80 " +
  "C 12 84 18 60 36 58 " +
  // rise into h (tall ascender)
  "C 50 56 60 36 84 38 " +
  "C 106 40 100 98 94 110 " +
  // h arch
  "C 88 122 70 114 78 100 " +
  "C 86 86 94 106 114 104 " +
  // i body (small bump; dot drawn separately)
  "C 126 103 124 86 138 90 " +
  "C 150 93 146 108 160 104 " +
  // v: dip to a point and back up
  "C 174 100 182 130 206 130 " +
  "C 230 130 222 100 246 94 " +
  // a: oval bowl + right stem
  "C 262 88 274 78 284 90 " +
  "C 294 102 276 112 270 100 " +
  "C 266 92 282 88 292 86 " +
  "C 302 84 306 100 312 108 " +
  // m: three humps
  "C 320 96 330 88 336 102 " +
  "C 342 88 352 88 358 102 " +
  "C 364 88 374 88 380 102 " +
  // flourish underline swoosh — long, rises then loops back
  "C 390 116 440 124 488 118 " +
  "C 528 113 556 130 578 112 " +
  "C 596 98 566 140 532 130";

/** svg coordinates of the i-dot (sits above the i body). */
const I_DOT_SVG = { x: 132, y: 44 };

type ScrollState = { progress: number; sections: number[] };
const scroll: ScrollState = { progress: 0, sections: [] };

/** Tracks page scroll progress + each section's progress position into a ref. */
function useScrollTracker() {
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      scroll.progress =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      scroll.sections = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        const top = el.getBoundingClientRect().top + window.scrollY;
        return max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    const settle = setTimeout(compute, 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(settle);
    };
  }, []);
}

function makeCircleTexture(): THREE.Texture {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

type Sampled = { points: THREE.Vector3[]; dot: THREE.Vector3; dotIdx: number };

/**
 * Samples the cursive "shivam" SVG path into ordered 3D points laid out
 * horizontally: writing direction → world X, letter height → world Y.
 * Also maps the separate i-dot into world space and finds its nearest
 * sample index (so it can light up as the orb passes).
 */
function sampleShivamPath(): Sampled {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.style.left = "-9999px";
  svg.style.top = "0";
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", SHIVAM_PATH);
  svg.appendChild(path);
  document.body.appendChild(svg);

  let len = 0;
  try {
    len = path.getTotalLength();
  } finally {
    /* keep attached until measured */
  }
  if (!len || !isFinite(len)) len = 1000;

  const raw: { x: number; y: number }[] = [];
  for (let i = 0; i < SAMPLE_N; i++) {
    const pt = path.getPointAtLength((i / (SAMPLE_N - 1)) * len);
    raw.push({ x: pt.x, y: pt.y });
  }
  document.body.removeChild(svg);

  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const p of raw) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const spanX = Math.max(1, maxX - minX);
  const midY = (minY + maxY) / 2;
  const halfH = Math.max(1, (maxY - minY) / 2);

  const mapX = (sx: number) => ((sx - minX) / spanX) * (2 * XSPAN) - XSPAN;
  const mapY = (sy: number) => -((sy - midY) / halfH) * HEIGHT_AMP;

  const points = raw.map(
    (p) => new THREE.Vector3(mapX(p.x), mapY(p.y), 0)
  );

  const dot = new THREE.Vector3(mapX(I_DOT_SVG.x), mapY(I_DOT_SVG.y), 0);

  // nearest sample index to the dot's X (used to light the dot as orb passes)
  let dotIdx = 0;
  let best = Infinity;
  for (let i = 0; i < points.length; i++) {
    const d = Math.abs(points[i].x - dot.x);
    if (d < best) {
      best = d;
      dotIdx = i;
    }
  }

  return { points, dot, dotIdx };
}

type Sim = {
  velocities: Float32Array;
  life: Float32Array;
  maxLife: Float32Array;
  base: Float32Array;
};

function Scene({ sampled }: { sampled: Sampled }) {
  const { points, dot, dotIdx } = sampled;
  const N = points.length;

  const particleGeo = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const start = points[0] ?? new THREE.Vector3(-XSPAN, 0, 0);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = start.x;
      positions[i * 3 + 1] = start.y;
      positions[i * 3 + 2] = 0;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [points]);

  const particleMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.09,
        map: makeCircleTexture(),
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    []
  );

  const circleTex = useMemo(() => makeCircleTexture(), []);

  const simRef = useRef<Sim | null>(null);
  if (!simRef.current) {
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const life = new Float32Array(PARTICLE_COUNT);
    const maxLife = new Float32Array(PARTICLE_COUNT);
    const base = new Float32Array(PARTICLE_COUNT * 3);
    const white = new THREE.Color("#ffffff");
    const silver = new THREE.Color("#cbd5e1");
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      life[i] = 0;
      maxLife[i] = 1;
      const c = Math.random() > 0.5 ? white : silver;
      base[i * 3] = c.r;
      base[i * 3 + 1] = c.g;
      base[i * 3 + 2] = c.b;
    }
    simRef.current = { velocities, life, maxLife, base };
  }

  // Dim tube: full signature (static).
  const dimGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, Math.min(440, N * 2), 0.02, 8, false);
  }, [points, N]);
  const dimGeoGlow = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, Math.min(440, N * 2), 0.09, 8, false);
  }, [points, N]);

  const brightRef = useRef<THREE.Mesh>(null);
  const brightGlowRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const orbGlowRef = useRef<THREE.Sprite>(null);
  const dotRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRef = useRef<THREE.Mesh>(null);

  const pulseState = useRef({ active: false, t: 0, idx: -1 });
  const lastNode = useRef(-1);
  const burst = useRef(0);
  const lastBuilt = useRef(-1);
  const orbPos = useRef(new THREE.Vector3(-XSPAN, 0, 0));
  const tmpA = useRef(new THREE.Vector3());
  const tmpB = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const sim = simRef.current;
    if (!sim || N < 2) return;
    const dt = Math.min(delta, 0.05);
    const p = scroll.progress;

    const tParam = p * (N - 1);
    const i0 = Math.min(N - 2, Math.max(0, Math.floor(tParam)));
    const i1 = Math.min(N - 1, i0 + 1);
    const f = tParam - i0;
    tmpA.current.copy(points[i0]);
    tmpB.current.copy(points[i1]);
    orbPos.current.lerpVectors(tmpA.current, tmpB.current, f);
    const oy = orbPos.current;

    // Rebuild bright (lit) tube as the orb advances (writes-itself L→R).
    const buildIdx = Math.min(N - 1, i0 + 1);
    if (buildIdx !== lastBuilt.current && buildIdx >= 1) {
      lastBuilt.current = buildIdx;
      const sub = points.slice(0, buildIdx + 1);
      if (sub.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(sub);
        const seg = Math.min(140, Math.max(8, sub.length * 2));
        const coreGeo = new THREE.TubeGeometry(curve, seg, 0.03, 8, false);
        const glowGeo = new THREE.TubeGeometry(curve, seg, 0.1, 8, false);
        if (brightRef.current) {
          const old = brightRef.current.geometry;
          brightRef.current.geometry = coreGeo;
          if (old && old !== coreGeo) old.dispose();
        } else {
          coreGeo.dispose();
        }
        if (brightGlowRef.current) {
          const old = brightGlowRef.current.geometry;
          brightGlowRef.current.geometry = glowGeo;
          if (old && old !== glowGeo) old.dispose();
        } else {
          glowGeo.dispose();
        }
      }
    }

    // Orb
    if (orbRef.current) orbRef.current.position.copy(oy);
    if (orbGlowRef.current) {
      orbGlowRef.current.position.copy(oy);
      const s = 0.62 + Math.sin(performance.now() * 0.005) * 0.06;
      orbGlowRef.current.scale.setScalar(s);
    }

    // i-dot — lights up as the orb passes its position
    if (dotRef.current) {
      const lit = tParam >= dotIdx - 0.5;
      const near = Math.abs(tParam - dotIdx) < 6;
      const mat = dotRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = lit ? 0.95 : near ? 0.5 : 0.15;
      dotRef.current.position.copy(dot);
      const sc = lit ? 0.06 : 0.045;
      dotRef.current.scale.setScalar(sc);
    }

    // Section nodes along the signature.
    const secs = scroll.sections;
    for (let i = 0; i < NODE_COUNT; i++) {
      const m = nodeRefs.current[i];
      if (!m) continue;
      const sp = secs[i] ?? 0;
      const nt = sp * (N - 1);
      const ni0 = Math.min(N - 2, Math.max(0, Math.floor(nt)));
      const ni1 = Math.min(N - 1, ni0 + 1);
      const nf = nt - ni0;
      tmpA.current.copy(points[ni0]);
      tmpB.current.copy(points[ni1]);
      const np = tmpA.current.lerp(tmpB.current, nf);
      m.position.copy(np);
      const dist = orbPos.current.distanceTo(np);
      const isNear = dist < 0.7;
      const isPassed = tParam >= nt - 0.05;
      const intensity = isPassed ? 1 : isNear ? 1 - dist / 0.7 : 0.12;
      const mMat = m.material as THREE.MeshBasicMaterial;
      mMat.opacity = 0.18 + intensity * 0.82;
      m.scale.setScalar(0.14 + intensity * 0.16);
    }

    // Crossing detection → pulse + burst.
    let passedIdx = -1;
    for (let i = 0; i < secs.length; i++) {
      if (p >= secs[i]) passedIdx = i;
    }
    if (passedIdx > lastNode.current && passedIdx >= 0) {
      lastNode.current = passedIdx;
      const sp = secs[passedIdx] ?? 0;
      const nt = sp * (N - 1);
      const ni0 = Math.min(N - 2, Math.max(0, Math.floor(nt)));
      const ni1 = Math.min(N - 1, ni0 + 1);
      const nf = nt - ni0;
      tmpA.current.copy(points[ni0]);
      tmpB.current.copy(points[ni1]);
      const np = tmpA.current.lerp(tmpB.current, nf);
      pulseState.current = { active: true, t: 0, idx: passedIdx };
      burst.current = 0.5;
      const { velocities, life, maxLife } = sim;
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < 48; k++) {
        const i = Math.floor(Math.random() * PARTICLE_COUNT);
        posAttr.setXYZ(
          i,
          np.x + (Math.random() - 0.5) * 0.1,
          np.y + (Math.random() - 0.5) * 0.1,
          0
        );
        const dir = new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          0
        ).normalize();
        const spd = 1.4 + Math.random() * 1.8;
        velocities[i * 3] = dir.x * spd;
        velocities[i * 3 + 1] = dir.y * spd;
        velocities[i * 3 + 2] = 0;
        life[i] = 0;
        maxLife[i] = 0.9 + Math.random() * 0.6;
      }
    } else if (passedIdx < lastNode.current) {
      lastNode.current = passedIdx;
    }

    // Pulse ring animation.
    if (pulseRef.current) {
      if (pulseState.current.active) {
        pulseState.current.t += dt;
        const dur = 0.85;
        const fr = pulseState.current.t / dur;
        const sp = secs[pulseState.current.idx] ?? 0;
        const nt = sp * (N - 1);
        const ni0 = Math.min(N - 2, Math.max(0, Math.floor(nt)));
        const ni1 = Math.min(N - 1, ni0 + 1);
        const nf = nt - ni0;
        tmpA.current.copy(points[ni0]);
        tmpB.current.copy(points[ni1]);
        const np = tmpA.current.lerp(tmpB.current, nf);
        if (fr >= 1) {
          pulseState.current.active = false;
          (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 0;
          pulseRef.current.scale.setScalar(0.01);
        } else {
          pulseRef.current.position.copy(np);
          pulseRef.current.scale.setScalar(0.2 + fr * 1.9);
          (pulseRef.current.material as THREE.MeshBasicMaterial).opacity =
            (1 - fr) * 0.6;
        }
      }
    }

    if (burst.current > 0) burst.current -= dt;

    // Particles — continuous leak from orb + recycle.
    const pts = pointsRef.current;
    if (pts) {
      const { velocities, life, maxLife, base } = sim;
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const colAttr = particleGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        life[i] += dt;
        if (life[i] >= maxLife[i]) {
          posAttr.setXYZ(
            i,
            oy.x + (Math.random() - 0.5) * 0.06,
            oy.y + (Math.random() - 0.5) * 0.06,
            0
          );
          const ang = Math.random() * Math.PI * 2;
          const spd =
            (0.5 + Math.random() * 0.9) * (burst.current > 0 ? 1.8 : 1);
          velocities[i * 3] = Math.cos(ang) * spd * 0.7;
          velocities[i * 3 + 1] = Math.sin(ang) * spd * 0.7 - 0.25;
          velocities[i * 3 + 2] = 0;
          life[i] = 0;
          maxLife[i] = 0.7 + Math.random() * 0.8;
        } else {
          const px = posAttr.getX(i) + velocities[i * 3] * dt;
          const py = posAttr.getY(i) + velocities[i * 3 + 1] * dt;
          posAttr.setXYZ(i, px, py, 0);
          velocities[i * 3 + 1] -= 0.2 * dt; // gentle gravity
        }
        const ff = 1 - life[i] / maxLife[i];
        colAttr.setXYZ(
          i,
          base[i * 3] * ff,
          base[i * 3 + 1] * ff,
          base[i * 3 + 2] * ff
        );
      }
      // Three.js requires flagging buffer attributes as dirty for GPU re-upload.
      // This imperative mutation is intentional and inherent to WebGL buffers.
      // eslint-disable-next-line react-hooks/immutability
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Dim full signature (glow + core) */}
      <mesh geometry={dimGeoGlow}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.035}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={dimGeo}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Bright lit portion (rebuilt as the orb advances) */}
      <mesh ref={brightGlowRef}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([points[0], points[1]]), 8, 0.1, 8, false]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.06}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={brightRef}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([points[0], points[1]]), 8, 0.03, 8, false]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* i-dot */}
      <mesh ref={dotRef} position={dot} scale={[0.045, 0.045, 0.045]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orb core */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <sprite ref={orbGlowRef} scale={[0.6, 0.6, 0.6]}>
        <spriteMaterial
          map={circleTex}
          color="#ffffff"
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Section nodes */}
      {SECTION_IDS.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
        >
          <torusGeometry args={[0.13, 0.02, 12, 32]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Crossing pulse ring */}
      <mesh ref={pulseRef} scale={[0.01, 0.01, 0.01]}>
        <torusGeometry args={[0.2, 0.015, 12, 40]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Leaking particles */}
      <points ref={pointsRef} geometry={particleGeo} material={particleMat} />
    </group>
  );
}

function subscribeBeam(cb: () => void) {
  const d = window.matchMedia("(min-width: 768px)");
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handler = () => cb();
  d.addEventListener("change", handler);
  m.addEventListener("change", handler);
  return () => {
    d.removeEventListener("change", handler);
    m.removeEventListener("change", handler);
  };
}

function getBeamSnapshot() {
  const d = window.matchMedia("(min-width: 768px)");
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  return d.matches && !m.matches;
}

function getBeamServerSnapshot() {
  return false;
}

export function EnergyBeam() {
  useScrollTracker();
  const show = useSyncExternalStore(
    subscribeBeam,
    getBeamSnapshot,
    getBeamServerSnapshot
  );
  const [sampled, setSampled] = useState<Sampled | null>(null);

  useEffect(() => {
    if (!show) return;
    const id = requestAnimationFrame(() => {
      try {
        setSampled(sampleShivamPath());
      } catch (e) {
        console.error("[energy-beam] failed to sample signature path", e);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [show]);

  if (!show || !sampled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 11], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Scene sampled={sampled} />
      </Canvas>
    </div>
  );
}
