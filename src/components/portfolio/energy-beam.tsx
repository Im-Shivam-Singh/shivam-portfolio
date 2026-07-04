"use client";

/**
 * Scroll-following Three.js energy beam shaped like a cursive "shivam"
 * signature.
 *
 * The beam is no longer a straight vertical line — it traces a flowing
 * cursive "shivam" path. The signature is authored as a single continuous
 * SVG stroke, sampled into 3D points, then oriented vertically so it flows
 * top → bottom down the page (the letters' tall/short strokes become the
 * left/right curves of the beam).
 *
 * A bright energy orb travels along the signature, synced to page scroll
 * progress. The "lit" portion of the signature above the orb acts as a
 * scroll-progress fill (the signature "writes itself" in light as you
 * scroll). The orb continuously leaks teal/cyan particles and, as it crosses
 * each section boundary (#home / #projects / #about / #contact), fires a
 * flaring pulse ring + particle burst — section to section.
 *
 * Desktop-only (>= 768px) and disabled for prefers-reduced-motion.
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SECTION_IDS = ["home", "projects", "about", "contact"];
const TOP_Y = 4.4;
const BOT_Y = -4.4;
const RANGE = TOP_Y - BOT_Y;
const NODE_COUNT = SECTION_IDS.length;
const PARTICLE_COUNT = 380;
const SAMPLE_N = 180;
const SWAY = 1.9; // horizontal amplitude (world units) for the signature's curves

/**
 * A single continuous cursive stroke approximating "shivam".
 * Authored in a ~540×220 SVG space; baseline y≈160, ascender y≈55.
 * Flow: s → h (tall) → i (bump) → v (dip) → a (oval) → m (three humps) → flourish.
 */
const SHIVAM_PATH =
  "M 95 115 " +
  "C 70 100 30 105 35 145 " + // s: over the top, down the left
  "C 38 175 85 180 92 150 " + // s: bottom curl right and up
  "C 96 132 78 128 70 142 " + // s: close the top
  "C 66 152 80 150 95 150 " + // s: exit right
  "C 105 120 120 55 150 55 " + // h: tall stem up to ascender
  "C 178 55 170 125 158 165 " + // h: downstroke to baseline
  "C 150 182 182 182 188 150 " + // h: arch
  "C 192 138 180 165 205 165 " + // h: exit to i
  "C 212 162 216 138 222 165 " + // i: body bump
  "C 228 175 234 150 244 162 " + // i → v
  "C 256 172 268 200 286 200 " + // v: down to point
  "C 304 200 300 168 322 160 " + // v: up from point
  "C 338 156 350 145 356 162 " + // a: oval top
  "C 364 182 344 192 336 178 " + // a: oval bottom
  "C 332 170 352 168 366 160 " + // a: to exit stem
  "C 378 152 384 150 388 168 " + // a: right stem down
  "C 398 150 414 150 416 168 " + // m: hump 1
  "C 418 150 434 150 436 168 " + // m: hump 2
  "C 438 150 454 150 456 168 " + // m: hump 3
  "C 462 180 486 150 504 142"; // m: final flourish up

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

/**
 * Samples the cursive "shivam" SVG path into an ordered array of 3D points.
 * svg_x (writing direction) → world Y (top → bottom).
 * svg_y (letter height) → world X (left ↔ right curves).
 */
function sampleShivamPath(): THREE.Vector3[] {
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

  const pts = raw.map(
    (p) =>
      new THREE.Vector3(
        ((p.y - midY) / halfH) * SWAY, // letter height → horizontal sway
        TOP_Y - ((p.x - minX) / spanX) * RANGE, // writing direction → vertical
        0
      )
  );
  // Recenter horizontally (in case the path isn't symmetric).
  let cx = 0;
  for (const p of pts) cx += p.x;
  cx /= pts.length;
  for (const p of pts) p.x -= cx;
  return pts;
}

type Sim = {
  velocities: Float32Array;
  life: Float32Array;
  maxLife: Float32Array;
  base: Float32Array;
};

function Scene({ points }: { points: THREE.Vector3[] }) {
  const N = points.length;

  // Particle geometry + material (render-safe useMemo).
  const particleGeo = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const start = points[0] ?? new THREE.Vector3(0, TOP_Y, 0);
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
        size: 0.1,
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

  // Mutable simulation buffers (ref, used only inside useFrame).
  const simRef = useRef<Sim | null>(null);
  if (!simRef.current) {
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const life = new Float32Array(PARTICLE_COUNT);
    const maxLife = new Float32Array(PARTICLE_COUNT);
    const base = new Float32Array(PARTICLE_COUNT * 3);
    const teal = new THREE.Color("#2dd4bf");
    const cyan = new THREE.Color("#06b6d4");
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      life[i] = 0;
      maxLife[i] = 1;
      const c = Math.random() > 0.5 ? teal : cyan;
      base[i * 3] = c.r;
      base[i * 3 + 1] = c.g;
      base[i * 3 + 2] = c.b;
    }
    simRef.current = { velocities, life, maxLife, base };
  }

  // Dim tube: full signature (static, built once).
  const dimGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, Math.min(400, N * 2), 0.02, 8, false);
  }, [points, N]);

  const dimGeoGlow = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, Math.min(400, N * 2), 0.09, 8, false);
  }, [points, N]);

  const brightRef = useRef<THREE.Mesh>(null);
  const brightGlowRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const orbGlowRef = useRef<THREE.Sprite>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRef = useRef<THREE.Mesh>(null);

  const pulseState = useRef({ active: false, t: 0, idx: -1 });
  const lastNode = useRef(-1);
  const burst = useRef(0);
  const lastBuilt = useRef(-1);
  const orbPos = useRef(new THREE.Vector3(0, TOP_Y, 0));
  const tmpA = useRef(new THREE.Vector3());
  const tmpB = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const sim = simRef.current;
    if (!sim || N < 2) return;
    const dt = Math.min(delta, 0.05);
    const p = scroll.progress;

    // Continuous parameter along the signature: 0 → N-1.
    const tParam = p * (N - 1);
    const i0 = Math.min(N - 2, Math.max(0, Math.floor(tParam)));
    const i1 = Math.min(N - 1, i0 + 1);
    const f = tParam - i0;
    tmpA.current.copy(points[i0]);
    tmpB.current.copy(points[i1]);
    orbPos.current.lerpVectors(tmpA.current, tmpB.current, f);
    const oy = orbPos.current;

    // Rebuild bright (lit) tube when the integer index advances.
    const buildIdx = Math.min(N - 1, i0 + 1);
    if (buildIdx !== lastBuilt.current && buildIdx >= 1) {
      lastBuilt.current = buildIdx;
      const sub = points.slice(0, buildIdx + 1);
      if (sub.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(sub);
        const seg = Math.min(120, Math.max(8, sub.length * 2));
        const coreGeo = new THREE.TubeGeometry(curve, seg, 0.032, 8, false);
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

    // Section nodes positioned along the signature.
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
      const isNear = dist < 0.6;
      const isPassed = tParam >= nt - 0.05;
      const intensity = isPassed ? 1 : isNear ? 1 - dist / 0.6 : 0.12;
      const mMat = m.material as THREE.MeshBasicMaterial;
      mMat.opacity = 0.18 + intensity * 0.82;
      m.scale.setScalar(0.15 + intensity * 0.16);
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
          color="#0e7c72"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={dimGeo}>
        <meshBasicMaterial
          color="#0e7c72"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Bright lit portion (rebuilt as the orb advances) */}
      <mesh ref={brightGlowRef}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([points[0], points[1]]), 8, 0.1, 8, false]} />
        <meshBasicMaterial
          color="#2dd4bf"
          transparent
          opacity={0.06}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={brightRef}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([points[0], points[1]]), 8, 0.032, 8, false]} />
        <meshBasicMaterial
          color="#2dd4bf"
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orb core */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.08, 20, 20]} />
        <meshBasicMaterial
          color="#7df0e3"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <sprite ref={orbGlowRef} scale={[0.6, 0.6, 0.6]}>
        <spriteMaterial
          map={circleTex}
          color="#2dd4bf"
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
          <torusGeometry args={[0.14, 0.022, 12, 32]} />
          <meshBasicMaterial
            color="#2dd4bf"
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Crossing pulse ring */}
      <mesh ref={pulseRef} scale={[0.01, 0.01, 0.01]}>
        <torusGeometry args={[0.2, 0.016, 12, 40]} />
        <meshBasicMaterial
          color="#67e8f9"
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
  const [points, setPoints] = useState<THREE.Vector3[] | null>(null);

  useEffect(() => {
    if (!show) return;
    // Sample after a tick so section anchors exist for accurate layout.
    const id = requestAnimationFrame(() => {
      try {
        setPoints(sampleShivamPath());
      } catch (e) {
        console.error("[energy-beam] failed to sample signature path", e);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [show]);

  if (!show || !points) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Scene points={points} />
      </Canvas>
    </div>
  );
}
