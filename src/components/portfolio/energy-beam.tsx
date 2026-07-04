"use client";

/**
 * Scroll-following Three.js energy beam.
 *
 * A glowing vertical conduit runs down the viewport. A bright energy "orb"
 * travels along it, synced to page scroll progress (0 → bottom). The orb
 * continuously leaks teal/cyan particles (additive blending) and, as it
 * crosses each section boundary (#home / #projects / #about / #contact), it
 * fires a flaring pulse ring + a burst of particles — "section to section".
 *
 * The lit portion of the beam above the orb acts as a scroll-progress fill.
 * Desktop-only (>= 768px) and disabled for prefers-reduced-motion.
 */

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SECTION_IDS = ["home", "projects", "about", "contact"];
const TOP_Y = 4.4;
const BOT_Y = -4.4;
const RANGE = TOP_Y - BOT_Y;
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
    const settle = setTimeout(compute, 600); // recompute after layout/fonts settle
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

function Scene() {
  // Geometry + material are created once and never reassigned (render-safe).
  const geo = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = TOP_Y;
      positions[i * 3 + 2] = 0;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  const mat = useMemo(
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

  // Mutable simulation buffers — held in a ref, accessed only inside useFrame.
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

  const brightCore = useRef<THREE.Mesh>(null);
  const brightGlow = useRef<THREE.Mesh>(null);
  const dimCore = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const orbGlowRef = useRef<THREE.Sprite>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRef = useRef<THREE.Mesh>(null);

  const pulseState = useRef({ active: false, t: 0, y: 0 });
  const lastNode = useRef(-1);
  const burst = useRef(0);
  const orbPos = useRef(new THREE.Vector3(0, TOP_Y, 0));

  useFrame((_, delta) => {
    const sim = simRef.current;
    if (!sim) return;
    const dt = Math.min(delta, 0.05);
    const p = scroll.progress;
    const targetY = TOP_Y - p * RANGE;
    orbPos.current.y += (targetY - orbPos.current.y) * Math.min(1, dt * 8);
    const oy = orbPos.current.y;

    const { velocities, life, maxLife, base } = sim;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const colAttr = geo.attributes.color as THREE.BufferAttribute;

    // Bright (lit, progress) segment above orb
    if (brightCore.current) {
      const h = Math.max(0.001, TOP_Y - oy);
      brightCore.current.scale.set(1, h, 1);
      brightCore.current.position.set(0, (TOP_Y + oy) / 2, 0);
    }
    if (brightGlow.current) {
      const h = Math.max(0.001, TOP_Y - oy);
      brightGlow.current.scale.set(1, h, 1);
      brightGlow.current.position.set(0, (TOP_Y + oy) / 2, 0);
    }
    // Dim segment below orb
    if (dimCore.current) {
      const h = Math.max(0.001, oy - BOT_Y);
      dimCore.current.scale.set(1, h, 1);
      dimCore.current.position.set(0, (oy + BOT_Y) / 2, 0);
    }

    // Orb
    if (orbRef.current) orbRef.current.position.set(0, oy, 0);
    if (orbGlowRef.current) {
      orbGlowRef.current.position.set(0, oy, 0);
      const s = 0.6 + Math.sin(performance.now() * 0.005) * 0.06;
      orbGlowRef.current.scale.setScalar(s);
    }

    // Section nodes — position by section progress, brighten when passed/near
    const secs = scroll.sections;
    for (let i = 0; i < NODE_COUNT; i++) {
      const m = nodeRefs.current[i];
      if (!m) continue;
      const sp = secs[i] ?? 0;
      const ny = TOP_Y - sp * RANGE;
      m.position.set(0, ny, 0);
      const dist = Math.abs(oy - ny);
      const isNear = dist < 0.5;
      const isPassed = oy <= ny + 0.03;
      const intensity = isPassed ? 1 : isNear ? 1 - dist / 0.5 : 0.12;
      const mMat = m.material as THREE.MeshBasicMaterial;
      mMat.opacity = 0.18 + intensity * 0.82;
      m.scale.setScalar(0.16 + intensity * 0.14);
    }

    // Crossing detection → pulse + burst
    let passedIdx = -1;
    for (let i = 0; i < secs.length; i++) {
      if (p >= secs[i]) passedIdx = i;
    }
    if (passedIdx > lastNode.current && passedIdx >= 0) {
      lastNode.current = passedIdx;
      const ny = TOP_Y - (secs[passedIdx] ?? 0) * RANGE;
      pulseState.current = { active: true, t: 0, y: ny };
      burst.current = 0.5;
      // Explosion of particles at the node
      for (let k = 0; k < 48; k++) {
        const i = Math.floor(Math.random() * PARTICLE_COUNT);
        posAttr.setXYZ(
          i,
          (Math.random() - 0.5) * 0.1,
          ny + (Math.random() - 0.5) * 0.1,
          0
        );
        const dir = new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          0
        ).normalize();
        const sp = 1.4 + Math.random() * 1.8;
        velocities[i * 3] = dir.x * sp;
        velocities[i * 3 + 1] = dir.y * sp;
        velocities[i * 3 + 2] = 0;
        life[i] = 0;
        maxLife[i] = 0.9 + Math.random() * 0.6;
      }
    } else if (passedIdx < lastNode.current) {
      lastNode.current = passedIdx; // allow re-trigger on scroll back down
    }

    // Pulse ring animation
    if (pulseRef.current) {
      if (pulseState.current.active) {
        pulseState.current.t += dt;
        const dur = 0.85;
        const f = pulseState.current.t / dur;
        if (f >= 1) {
          pulseState.current.active = false;
          (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 0;
          pulseRef.current.scale.setScalar(0.01);
        } else {
          pulseRef.current.position.set(0, pulseState.current.y, 0);
          pulseRef.current.scale.setScalar(0.2 + f * 1.8);
          (pulseRef.current.material as THREE.MeshBasicMaterial).opacity =
            (1 - f) * 0.6;
        }
      }
    }

    if (burst.current > 0) burst.current -= dt;

    // Particles — continuous leak from orb + recycle
    const pts = pointsRef.current;
    if (pts) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        life[i] += dt;
        if (life[i] >= maxLife[i]) {
          posAttr.setXYZ(
            i,
            (Math.random() - 0.5) * 0.06,
            oy + (Math.random() - 0.5) * 0.06,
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
        const f = 1 - life[i] / maxLife[i];
        colAttr.setXYZ(
          i,
          base[i * 3] * f,
          base[i * 3 + 1] * f,
          base[i * 3 + 2] * f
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
      {/* Dim bottom segment (below orb) */}
      <mesh ref={dimCore}>
        <cylinderGeometry args={[0.02, 0.02, 1, 12]} />
        <meshBasicMaterial
          color="#0e7c72"
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Bright lit segment (above orb = progress fill) */}
      <mesh ref={brightGlow}>
        <cylinderGeometry args={[0.16, 0.16, 1, 16]} />
        <meshBasicMaterial
          color="#2dd4bf"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={brightCore}>
        <cylinderGeometry args={[0.03, 0.03, 1, 16]} />
        <meshBasicMaterial
          color="#2dd4bf"
          transparent
          opacity={0.45}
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
      {/* Orb glow sprite */}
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
      <points ref={pointsRef} geometry={geo} material={mat} />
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
  if (!show) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
