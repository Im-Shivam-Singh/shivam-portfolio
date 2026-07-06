"use client";

/**
 * Scroll-following Three.js energy beam shaped EXACTLY like the handwritten
 * "shivam" signature (traced from upload/shivam.png).
 *
 * The signature's ink centerline was extracted (skeletonized + gap-bridged +
 * simplified + resampled) into `SIGNATURE_PATH` in src/lib/signature-path.ts.
 * This component builds a TubeGeometry along those points and drives:
 *   - a bright orb that travels the path as you scroll (the signature
 *     "writes itself" from start to end),
 *   - a separate i-dot that lights up the moment the orb passes it,
 *   - leaking white particles,
 *   - a flaring pulse + burst at each section boundary.
 *
 * Premium black & white. Desktop-only (>= 768px), respects reduced-motion.
 */

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  SIGNATURE_PATH,
  SIGNATURE_DOT,
  SIGNATURE_DOT_INDEX,
} from "@/lib/signature-path";

const SECTION_IDS = ["home", "projects", "testimonials", "about", "contact"];
const NODE_COUNT = SECTION_IDS.length;
const PARTICLE_COUNT = 380;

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

type Sim = {
  velocities: Float32Array;
  life: Float32Array;
  maxLife: Float32Array;
  base: Float32Array;
};

const DOT_POS = new THREE.Vector3(SIGNATURE_DOT[0], SIGNATURE_DOT[1], 0);

function Scene({ points }: { points: THREE.Vector3[] }) {
  const N = points.length;

  const particleGeo = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const start = points[0] ?? new THREE.Vector3(0, 0, 0);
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
    const violet = new THREE.Color("#a855f7");
    const fuchsia = new THREE.Color("#e879f9");
    const pink = new THREE.Color("#f9a8d4");
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      life[i] = 0;
      maxLife[i] = 1;
      const r = Math.random();
      const c = r > 0.66 ? violet : r > 0.33 ? fuchsia : pink;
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
  const orbPos = useRef(new THREE.Vector3(points[0]?.x ?? 0, points[0]?.y ?? 0, 0));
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

    // Rebuild bright (lit) tube as the orb advances (writes-itself).
    const buildIdx = Math.min(N - 1, i0 + 1);
    if (buildIdx !== lastBuilt.current && buildIdx >= 1) {
      lastBuilt.current = buildIdx;
      const sub = points.slice(0, buildIdx + 1);
      if (sub.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(sub);
        const seg = Math.min(160, Math.max(8, sub.length * 2));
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

    // i-dot — lights up as the orb passes its index
    if (dotRef.current) {
      const lit = tParam >= SIGNATURE_DOT_INDEX - 0.5;
      const near = Math.abs(tParam - SIGNATURE_DOT_INDEX) < 6;
      const mat = dotRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = lit ? 1 : near ? 0.6 : 0.28;
      dotRef.current.position.copy(DOT_POS);
      dotRef.current.scale.setScalar(lit ? 0.075 : 0.055);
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
      {/* Dim full signature (glow + core) — visible, readable trace of the
          whole signature in soft violet so the full shape is always readable. */}
      <mesh geometry={dimGeoGlow}>
        <meshBasicMaterial
          color="#a855f7"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={dimGeo}>
        <meshBasicMaterial
          color="#c084fc"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Bright lit portion (rebuilt as the orb advances) — vivid violet→
          fuchsia ink, clearly readable as it "writes itself". */}
      <mesh ref={brightGlowRef}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([points[0], points[1]]), 8, 0.13, 8, false]} />
        <meshBasicMaterial
          color="#e879f9"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={brightRef}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([points[0], points[1]]), 8, 0.04, 8, false]} />
        <meshBasicMaterial
          color="#f5d0fe"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* i-dot */}
      <mesh ref={dotRef} position={DOT_POS} scale={[0.055, 0.055, 0.055]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color="#f0abfc"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orb core */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.085, 20, 20]} />
        <meshBasicMaterial
          color="#fdf4ff"
          transparent
          opacity={1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <sprite ref={orbGlowRef} scale={[0.8, 0.8, 0.8]}>
        <spriteMaterial
          map={circleTex}
          color="#e879f9"
          transparent
          opacity={0.85}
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
            color="#e879f9"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Crossing pulse ring */}
      <mesh ref={pulseRef} scale={[0.01, 0.01, 0.01]}>
        <torusGeometry args={[0.2, 0.015, 12, 40]} />
        <meshBasicMaterial
          color="#f0abfc"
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

// Build the Vector3 points once (module-level, stable).
const PATH_POINTS: THREE.Vector3[] = SIGNATURE_PATH.map(
  ([x, y]) => new THREE.Vector3(x, y, 0)
);

export function EnergyBeam() {
  useScrollTracker();
  const show = useSyncExternalStore(
    subscribeBeam,
    getBeamSnapshot,
    getBeamServerSnapshot
  );
  // `show` is false on the server (getBeamServerSnapshot) and correct on the
  // client, so the Canvas only mounts after hydration — no extra guard needed.
  if (!show) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 12.8], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Scene points={PATH_POINTS} />
      </Canvas>
    </div>
  );
}
