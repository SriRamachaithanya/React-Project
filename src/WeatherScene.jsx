import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LAND = {
  grass: "#7cc25a", hill: "#5fac4c", tree: "#3f9a52", pine: "#2f7f56", roof: "#e4573d", water: "#4cb7e0",
};
const SNOW_LAND = {
  grass: "#f4f9fd", hill: "#e6f0f8", tree: "#dcebf3", pine: "#c4dde6", roof: "#f7fbff", water: "#b9dff0",
};

function Clay({ color, ...props }) {
  return <meshStandardMaterial color={color} roughness={0.85} {...props} />;
}

function Block({ size, radius = 0.05, color, ...props }) {
  const [x, y, z] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(x, y, z, 3, radius), [x, y, z, radius]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      <Clay color={color} />
    </mesh>
  );
}

function Ground({ land }) {
  // Outline of the floating island, turned around its middle.
  const rock = useMemo(() => [
    [0, -1.45], [0.5, -1.35], [1.0, -1.1], [1.7, -0.8], [2.3, -0.5], [2.75, -0.25], [2.8, -0.1], [0, -0.1],
  ].map(([x, y]) => new THREE.Vector2(x, y)), []);
  const turf = useMemo(() => [
    [0, -0.3], [2.75, -0.3], [2.95, -0.2], [3.0, -0.08], [2.93, 0], [2.8, 0.04], [0, 0.04],
  ].map(([x, y]) => new THREE.Vector2(x, y)), []);

  return (
    <>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[rock, 14]} />
        <meshStandardMaterial color="#a8714b" roughness={0.95} flatShading />
      </mesh>
      <mesh receiveShadow>
        <latheGeometry args={[turf, 64]} />
        <Clay color={land.grass} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-1.35, -0.02, -1.3]} scale={[1.25, 0.8, 0.95]} castShadow receiveShadow>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Clay color={land.hill} />
      </mesh>
      <mesh position={[1.25, 0.05, 1.25]} rotation-x={-Math.PI / 2} scale={[1.05, 0.72, 1]} receiveShadow>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color={land.water} roughness={0.15} metalness={0.1} />
      </mesh>
      {[[-0.35, 0.95], [-0.5, 1.4], [-0.4, 1.85], [-0.2, 2.3]].map(([x, z]) => (
        <mesh key={z} position={[x, 0.05, z]} scale={[1, 0.25, 0.8]} receiveShadow>
          <sphereGeometry args={[0.18, 16, 10]} />
          <Clay color="#e9d3ae" />
        </mesh>
      ))}
    </>
  );
}

function House({ land, lit }) {
  const roof = useMemo(() => {
    const shape = new THREE.Shape([[-0.82, 0], [0.82, 0], [0, 0.72]].map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ExtrudeGeometry(shape, { depth: 1.35, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 });
  }, []);
  const glass = lit
    ? { color: "#ffd27a", emissive: "#ffb03a", emissiveIntensity: 1.6 }
    : { color: "#9bdcf5" };

  return (
    <group position={[-0.35, 0.04, 0]}>
      <Block size={[1.3, 0.95, 1.15]} position={[0, 0.47, 0]} color="#fff3de" />
      <mesh geometry={roof} position={[0, 0.93, -0.68]} castShadow receiveShadow><Clay color={land.roof} /></mesh>
      <Block size={[0.2, 0.6, 0.2]} position={[0.42, 1.45, -0.25]} color="#c98a66" />
      <Block size={[0.3, 0.55, 0.08]} position={[0, 0.28, 0.58]} color="#2e6f8e" />
      {[-0.42, 0.42].map((x) => (
        <Block key={x} size={[0.31, 0.33, 0.05]} position={[x, 0.55, 0.57]} color="#ffffff" />
      ))}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 0.55, 0.6]}>
          <planeGeometry args={[0.22, 0.24]} />
          <meshStandardMaterial {...glass} />
        </mesh>
      ))}
      <mesh position={[0.66, 0.55, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.3, 0.28]} />
        <meshStandardMaterial {...glass} />
      </mesh>
      {lit && <pointLight position={[0, 0.6, 1.2]} color="#ffb45a" intensity={3} distance={3.5} />}
    </group>
  );
}

function Windmill({ windSpeed }) {
  const blades = useRef();
  // The blades turn faster when the real wind is stronger.
  useFrame((_, delta) => {
    blades.current.rotation.z -= Math.min(delta, 0.1) * (0.3 + windSpeed * 0.35);
  });

  return (
    <group position={[1.35, 0.04, -0.95]} rotation-y={0.15}>
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.42, 1.7, 24]} />
        <Clay color="#fdf6ea" />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <coneGeometry args={[0.36, 0.42, 24]} />
        <Clay color="#2e6f8e" />
      </mesh>
      <group ref={blades} position={[0, 1.55, 0.36]}>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.14, 16]} />
          <Clay color="#e4573d" />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation-z={(i * Math.PI) / 2 + 0.4}>
            <Block size={[0.2, 0.85, 0.04]} radius={0.02} position={[0.05, 0.52, 0]} color="#ffffff" />
          </group>
        ))}
      </group>
    </group>
  );
}

const TREES = [
  { at: [-2.15, 0.1, 0.25], size: 1, pine: true },
  { at: [-1.75, 0.04, 1.2], size: 0.85 },
  { at: [-1.75, 0.66, -1.2], size: 0.95, pine: true },
  { at: [-0.95, 0.6, -1.55], size: 0.75, pine: true },
  { at: [2.3, 0.04, 0.2], size: 0.95 },
  { at: [0.55, 0.04, -1.95], size: 0.9 },
  { at: [2.15, 0.04, -1.5], size: 0.7, pine: true },
];

function Tree({ at, size, pine, land, windSpeed }) {
  const tree = useRef();
  useFrame(({ clock }) => {
    const sway = Math.min(0.012 * windSpeed, 0.12);
    tree.current.rotation.z = Math.sin(clock.elapsedTime * 1.6 + at[0] * 2) * sway;
  });

  return (
    <group ref={tree} position={at} scale={size}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 0.45, 10]} />
        <Clay color="#8a5a3c" />
      </mesh>
      {pine
        ? [[0.5, 0.42], [0.8, 0.33], [1.08, 0.23]].map(([y, r]) => (
          <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
            <coneGeometry args={[r, 0.5, 20]} />
            <Clay color={land.pine} />
          </mesh>
        ))
        : [[0, 0.72, 0, 0.38], [0.24, 0.58, 0.1, 0.26], [-0.22, 0.6, 0.08, 0.27]].map(([x, y, z, r]) => (
          <mesh key={x} position={[x, y, z]} castShadow receiveShadow>
            <sphereGeometry args={[r, 24, 16]} />
            <Clay color={land.tree} />
          </mesh>
        ))}
    </group>
  );
}

const PUFFS = [[0, 0, 0, 0.55], [0.55, -0.08, 0.05, 0.42], [-0.55, -0.1, 0, 0.4], [0.2, 0.28, -0.1, 0.42], [-0.25, 0.2, 0.12, 0.38], [0.95, -0.2, 0, 0.26], [-0.92, -0.2, 0.05, 0.25]];

function Cloud({ at, size = 1, color, speed }) {
  const cloud = useRef();
  useFrame(({ clock }) => {
    cloud.current.position.x = at[0] + Math.sin(clock.elapsedTime * speed + at[2]) * 0.45;
    cloud.current.position.y = at[1] + Math.sin(clock.elapsedTime * 0.6 + at[0]) * 0.07;
  });
  return (
    <group ref={cloud} position={at} scale={size}>
      {PUFFS.map(([x, y, z, r]) => (
        <mesh key={x} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 28, 20]} />
          <Clay color={color} />
        </mesh>
      ))}
    </group>
  );
}

const FEW_CLOUDS = [[[-2.1, 2.7, -0.6], 0.62], [[1.1, 3.25, -1.5], 0.5]];
const MANY_CLOUDS = [[[-1.7, 2.75, 0.1], 0.95], [[0.35, 3.15, -0.6], 1.2], [[1.95, 2.7, 0.2], 0.85], [[-0.5, 3.4, -1.4], 1]];
const CLOUD_COLORS = { clear: "#ffffff", clouds: "#ffffff", rain: "#8fa3b3", thunder: "#5d6180", snow: "#eef4f9", mist: "#e8eeee" };

function useGlowTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.4, "rgba(255,255,255,0.35)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

function SunOrMoon({ isDay }) {
  const glow = useGlowTexture();
  return (
    <group position={[2.5, 3.15, -2.2]}>
      <mesh>
        <sphereGeometry args={[isDay ? 0.7 : 0.5, 40, 28]} />
        <meshStandardMaterial
          color={isDay ? "#ffc933" : "#f3efdc"}
          emissive={isDay ? "#ffb300" : "#cfd6ee"}
          emissiveIntensity={isDay ? 0.75 : 0.35}
          roughness={0.9}
        />
      </mesh>
      {!isDay && [[-0.2, 0.15, 0.1], [0.15, -0.12, 0.13], [0.1, 0.25, 0.07]].map(([x, y, r]) => (
        <mesh key={x} position={[x, y, 0.42]} scale={[1, 1, 0.35]}>
          <sphereGeometry args={[r, 16, 12]} />
          <Clay color="#d3cfbd" />
        </mesh>
      ))}
      <sprite scale={isDay ? 4.4 : 2.8} position={[0, 0, -0.8]}>
        <spriteMaterial map={glow} color={isDay ? "#fff0b0" : "#a9bfff"} opacity={isDay ? 0.85 : 0.5} depthWrite={false} />
      </sprite>
    </group>
  );
}

function Stars() {
  const positions = useMemo(() => Float32Array.from({ length: 260 * 3 }, (_, i) => (
    i % 3 === 2 ? -9 : (Math.random() - 0.5) * (i % 3 === 0 ? 34 : 18) + (i % 3 === 1 ? 3 : 0)
  )), []);
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={2.2} sizeAttenuation={false} color="#ffffff" transparent opacity={0.75} />
    </points>
  );
}

// Rain and snow are one shape drawn many times, which stays fast on phones.
function Falling({ kind, count, windSpeed }) {
  const mesh = useRef();
  const drops = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 6.2,
    y: Math.random() * 5,
    z: (Math.random() - 0.5) * 5.4,
    speed: 0.8 + Math.random() * 0.5,
    phase: Math.random() * 6,
  })), [count]);
  const helper = useMemo(() => new THREE.Object3D(), []);
  const snow = kind === "snow";
  const slant = snow ? 0 : Math.min(windSpeed * 0.02, 0.3);

  useFrame(({ clock }, delta) => {
    drops.forEach((drop, i) => {
      drop.y -= Math.min(delta, 0.1) * drop.speed * (snow ? 0.75 : 6.5);
      const onIsland = Math.hypot(drop.x, drop.z) < 2.9;
      if (drop.y < (onIsland ? 0 : -2)) drop.y = 2.9;
      const drift = snow ? Math.sin(clock.elapsedTime + drop.phase) * 0.25 : -(2.9 - drop.y) * slant;
      helper.position.set(drop.x + drift, drop.y, drop.z);
      helper.rotation.z = -slant;
      helper.updateMatrix();
      mesh.current.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
      {snow ? <sphereGeometry args={[0.045, 8, 6]} /> : <cylinderGeometry args={[0.012, 0.012, 0.32, 5]} />}
      <meshBasicMaterial color={snow ? "#ffffff" : "#d4efff"} transparent opacity={snow ? 0.95 : 0.7} />
    </instancedMesh>
  );
}

function Lightning() {
  const bolt = useRef();
  const light = useRef();
  const shape = useMemo(() => {
    const points = [[0.1, 0], [-0.35, -1.0], [-0.05, -0.95], [-0.3, -1.9], [0.4, -0.75], [0.08, -0.8], [0.42, 0]];
    return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  }, []);

  // One soft strike every five seconds, so the screen never flickers quickly.
  useFrame(({ clock }) => {
    const strength = Math.max(0, 1 - (clock.elapsedTime % 5) / 0.9);
    bolt.current.material.opacity = Math.min(1, 0.12 + strength * 1.6);
    light.current.intensity = strength * 35;
  });

  return (
    <group position={[0.9, 2.55, 1.1]} scale={1.15}>
      <mesh ref={bolt}>
        <extrudeGeometry args={[shape, { depth: 0.08, bevelEnabled: false }]} />
        <meshBasicMaterial color="#ffe27a" transparent />
      </mesh>
      <pointLight ref={light} position={[0, -0.4, 1]} color="#dfe4ff" distance={9} />
    </group>
  );
}

const MIST = [[-1.6, 0.5, 1.9, 4.6], [1.5, 0.35, 2.2, 4.4], [0, 1.1, 1.3, 5.2], [2.4, 1.3, 0, 4.4], [-2.5, 1.4, -0.2, 4.6], [0.2, -0.5, 2.7, 5.4]];

function Mist() {
  const glow = useGlowTexture();
  const banks = useRef();
  useFrame(({ clock }) => {
    banks.current.children.forEach((bank, i) => {
      bank.position.x = MIST[i][0] + Math.sin(clock.elapsedTime * 0.25 + i * 1.7) * 0.8;
    });
  });
  return (
    <group ref={banks}>
      {MIST.map(([x, y, z, size]) => (
        <sprite key={x} position={[x, y, z]} scale={[size, size * 0.42, 1]}>
          <spriteMaterial map={glow} color="#f4f8f8" opacity={0.75} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

function Island({ scene, isDay, windSpeed, turn }) {
  const group = useRef();
  const { width, height } = useThree((state) => state.viewport);
  const wide = useThree((state) => state.size.width >= 900);
  const land = scene === "snow" ? SNOW_LAND : LAND;
  const wet = scene === "rain" || scene === "thunder";
  const covered = scene !== "clear";

  // Right of the text on a computer, under it on a phone.
  const scale = wide ? Math.min(width / 14.5, height / 9.6) : Math.min(width / 6.9, height / 12);
  const position = wide ? [width * 0.2, height * 0.035, 0] : [0, -height * 0.29, 0];

  useFrame(({ clock }, delta) => {
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 5);
    const target = -0.35 + turn.current + Math.sin(clock.elapsedTime * 0.25) * 0.18;
    group.current.rotation.y += (target - group.current.rotation.y) * ease;
    group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.8) * 0.06;
  });

  return (
    <group position={[position[0], 0, 0]} scale={scale}>
      {!covered && <group position-y={wide ? 0 : position[1] / scale + 0.4}><SunOrMoon isDay={isDay} /></group>}
      <group ref={group} position-y={position[1]} rotation-y={-0.35}>
        <Ground land={land} />
        <House land={land} lit={!isDay || wet || scene === "mist"} />
        <Windmill windSpeed={windSpeed} />
        {TREES.map((tree) => <Tree key={tree.at.join()} {...tree} land={land} windSpeed={windSpeed} />)}
        {(covered ? MANY_CLOUDS : FEW_CLOUDS).map(([at, size]) => (
          <Cloud key={at.join()} at={at} size={size} color={CLOUD_COLORS[scene]} speed={0.12 + windSpeed * 0.03} />
        ))}
        {wet && <Falling kind="rain" count={scene === "thunder" ? 420 : 300} windSpeed={windSpeed} />}
        {scene === "snow" && <Falling kind="snow" count={260} windSpeed={windSpeed} />}
        {scene === "thunder" && <Lightning />}
        {scene === "mist" && <Mist />}
      </group>
    </group>
  );
}

const SUNLIGHT = { clear: 3, clouds: 2, rain: 1.2, thunder: 0.8, snow: 2, mist: 1.4 };

export default function WeatherScene({ scene, isDay, windSpeed }) {
  const [still] = useState(reducedMotion);
  const turn = useRef(0);
  const drag = useRef(null);

  useEffect(() => {
    const move = (evt) => {
      if (drag.current === null) return;
      turn.current += (evt.clientX - drag.current) * 0.008;
      drag.current = evt.clientX;
    };
    const stop = () => { drag.current = null; };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const snow = scene === "snow";
  const sunlight = SUNLIGHT[scene] * (isDay ? 1 : 0.35);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      frameloop={still ? "demand" : "always"}
      camera={{ fov: 30, position: [0, 4.6, 15] }}
      onCreated={({ camera }) => camera.lookAt(0, 0.6, 0)}
      onPointerDown={(evt) => { drag.current = evt.clientX; }}
    >
      <hemisphereLight args={[isDay ? "#ffffff" : "#8fa6e8", isDay ? (snow ? "#c9dcf0" : "#c8b28a") : "#26305a", isDay ? (snow ? 2.6 : 1.7) : 0.9]} />
      <directionalLight
        castShadow
        position={[6, 9, 5]}
        intensity={sunlight}
        color={isDay ? (snow ? "#f2f8ff" : "#fff1d6") : "#a9bcff"}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-normalBias={0.04}
      />
      {!isDay && scene === "clear" && <Stars />}
      <Island scene={scene} isDay={isDay} windSpeed={windSpeed} turn={turn} />
    </Canvas>
  );
}
