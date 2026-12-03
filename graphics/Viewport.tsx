"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, DoubleSide, PlaneGeometry, ShaderMaterial, Vector2 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { particleFragment, particleVertex, sculptureFragment, sculptureVertex, terrainFragment, terrainVertex } from "./shaders";
import { qualities, type Quality, type Study } from "./studies";

type Props = {
  study: Study["id"];
  quality: Quality;
  count: number;
  dispersed: boolean;
  running: boolean;
  onReady: () => void;
  onFailure: () => void;
};

const shots = {
  A: { distance: 11.2, height: 2.1, shift: -0.6 },
  B: { distance: 10.2, height: 1.65, shift: -0.65 },
  C: { distance: 14.3, height: 5.7, shift: -0.1 },
};

function Director({ study, running, onReady, onFailure }: Pick<Props, "study" | "running" | "onReady" | "onFailure">) {
  const { gl, invalidate, size } = useThree();
  const ready = useRef(false);
  const elapsed = useRef(0);
  const pointer = useRef(new Vector2());
  const capture = useRef<number[] | null>(null);

  useEffect(() => {
    const canvas = gl.domElement;
    const loseContext = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener("webglcontextlost", loseContext);
    return () => canvas.removeEventListener("webglcontextlost", loseContext);
  }, [gl, onFailure]);

  useEffect(() => {
    invalidate();
  }, [invalidate, running]);

  useEffect(() => {
    const canvas = gl.domElement;
    // Opt-in frame timestamps keep instrumentation out of normal rendering.
    if (!new URLSearchParams(location.search).has("benchmark")) return;
    const frames: number[] = [];
    capture.current = frames;
    Object.assign(canvas, { labFrames: frames });
    return () => {
      capture.current = null;
    };
  }, [gl]);

  useFrame(({ camera, pointer: input }, delta) => {
    const shot = shots[study];
    const dt = Math.min(delta, 0.05);
    if (running) {
      elapsed.current += dt;
      pointer.current.lerp(input, 1 - Math.exp(-2.6 * dt));
      const frames = capture.current;
      if (frames && frames.length < 3600) frames.push(performance.now());
    }
    const aspect = size.width / Math.max(size.height, 1);
    const portrait = aspect < 1;
    const drift = Math.sin(elapsed.current * 0.21) * 0.47;
    const offset = pointer.current;
    const distance = shot.distance * (portrait ? 1 + (1 - aspect) * 1.35 : 1);
    const shift = portrait ? 0 : shot.shift * Math.min(aspect, 2.2);
    camera.position.set(drift + offset.x * 0.48, shot.height + offset.y * 0.3, distance);
    camera.lookAt(shift, portrait ? 0.94 : 0.46, 0);

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });
  return null;
}

function randomStream() {
  let seed = 87126;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function particleGeometry(count: number) {
  const random = randomStream();
  const positions = new Float32Array(count * 3);
  const scattered = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const strand = i % 11;
    const t = random() * Math.PI * 2;
    const phase = 2 * t + strand * Math.PI * 2 / 11;
    const radius = 1.85 + 0.68 * Math.cos(3 * t);
    const jitter = (random() - 0.5) * 0.26;
    positions[i * 3] = (radius + 0.54 * Math.cos(phase) + jitter) * Math.cos(t) * 1.25;
    positions[i * 3 + 1] = (radius + 0.54 * Math.cos(phase) + jitter) * Math.sin(t) * 0.84;
    positions[i * 3 + 2] = 0.85 * Math.sin(3 * t) + 0.56 * Math.sin(phase) + jitter;
    const theta = random() * Math.PI * 2;
    const z = random() * 2 - 1;
    const r = 4.8 * Math.cbrt(random());
    const disk = r * Math.sqrt(1 - z * z);
    scattered[i * 3] = Math.cos(theta) * disk;
    scattered[i * 3 + 1] = Math.sin(theta) * disk * 0.66;
    scattered[i * 3 + 2] = z * r * 0.7;
    seeds[i] = random();
  }
  return new BufferGeometry()
    .setAttribute("position", new BufferAttribute(positions, 3))
    .setAttribute("scatter", new BufferAttribute(scattered, 3))
    .setAttribute("seed", new BufferAttribute(seeds, 1));
}

function useAnimatedMaterial(running: boolean, dispersed = false) {
  const material = useRef<ShaderMaterial>(null);
  const previousTarget = useRef(0);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uPixelRatio: { value: 1 },
  }), []);
  useFrame(({ gl }, delta) => {
    if (!material.current) return;
    const { uTime, uPixelRatio, uMorph } = material.current.uniforms;
    const dt = Math.min(delta, 0.05);
    if (running) uTime.value += dt;
    uPixelRatio.value = gl.getPixelRatio();
    const target = Number(dispersed);
    if (running) uMorph.value += (target - uMorph.value) * (1 - Math.exp(-2.4 * dt));
    else if (target !== previousTarget.current) uMorph.value = target;
    previousTarget.current = target;
  });
  return { material, uniforms };
}

function Particles({ count, running, dispersed }: Pick<Props, "count" | "running" | "dispersed">) {
  const geometry = useMemo(() => particleGeometry(count), [count]);
  const { material, uniforms } = useAnimatedMaterial(running, dispersed);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [dispersed, invalidate]);
  return (
    <points geometry={geometry} rotation={[-0.22, -0.32, -0.22]} frustumCulled={false}>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={particleVertex} fragmentShader={particleFragment}
        transparent depthWrite={false} />
    </points>
  );
}

function Surface({ study, quality, running }: Pick<Props, "quality" | "running"> & { study: "B" | "C" }) {
  const sculpture = study === "B";
  const resolution = sculpture ? qualities[quality].sculpture : qualities[quality].terrain;
  const geometry = useMemo(() => {
    if (!sculpture) return new PlaneGeometry(1, 1, resolution, resolution);
    const ribbons = [0, 1, 2].map((layer) => {
      const ribbon = new PlaneGeometry(1, 1, resolution, Math.round(resolution / 9));
      const values = new Float32Array(ribbon.attributes.position.count).fill(layer);
      return ribbon.setAttribute("layerIndex", new BufferAttribute(values, 1));
    });
    const merged = mergeGeometries(ribbons);
    ribbons.forEach((ribbon) => ribbon.dispose());
    return merged;
  }, [resolution, sculpture]);
  const { material, uniforms } = useAnimatedMaterial(running);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={material} uniforms={uniforms} side={DoubleSide}
        vertexShader={sculpture ? sculptureVertex : terrainVertex}
        fragmentShader={sculpture ? sculptureFragment : terrainFragment} />
    </mesh>
  );
}

export default function Viewport(props: Props) {
  const { study, quality, running } = props;
  return (
    <div className="viewport" aria-hidden="true">
      <Canvas
        camera={{ fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: false, alpha: false, powerPreference: "default" }}
        dpr={[0.75, qualities[quality].dpr]}
        frameloop={running ? "always" : "demand"}
      >
        <color attach="background" args={[study === "C" ? "#0b191b" : "#071011"]} />
        <Director {...props} />
        {study === "A" ? <Particles {...props} /> : <Surface study={study} quality={quality} running={running} />}
      </Canvas>
    </div>
  );
}
