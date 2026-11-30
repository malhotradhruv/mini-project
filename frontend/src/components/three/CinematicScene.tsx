import React, { useMemo, useRef, Component, ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { InterceptorVehicle } from './InterceptorVehicle';

interface CinematicSceneProps {
  scrollProgress: React.MutableRefObject<number>;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion?: boolean;
}

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}

const GRID_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GRID_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSignal;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 coord = vWorldPos.xz;
    coord.y -= uTime * (1.2 + uSpeed * 18.0);

    vec2 grid = abs(fract(coord * 0.5 - 0.5) - 0.5) / fwidth(coord * 0.5);
    float line = min(grid.x, grid.y);
    float gridAlpha = 1.0 - min(line, 1.0);

    float dist = length(vWorldPos.xz);
    float fade = exp(-dist * 0.055);

    // Chapter 1 radial signal pulse
    float ring = sin(dist * 1.6 - uTime * 3.2);
    float pulse = smoothstep(0.88, 1.0, ring) * uSignal * exp(-dist * 0.08);

    vec3 teal = vec3(0.28, 0.72, 0.68);
    vec3 cyan = vec3(0.49, 0.91, 0.87);

    vec3 col = teal * gridAlpha * 0.22 * fade + cyan * pulse * 0.55;
    float alpha = (gridAlpha * 0.35 * fade) + pulse * 0.5;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
  }
`;

function TelemetryGround({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uSignal: { value: 1 },
    }),
    []
  );

  useFrame((state) => {
    const p = scrollProgress.current;
    const pursuit = Math.sin(THREE.MathUtils.clamp((p - 0.15) / 0.4, 0, 1) * Math.PI);
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uSpeed.value = pursuit;
    uniforms.uSignal.value = 1.0 - THREE.MathUtils.clamp((p - 0.18) / 0.2, 0, 1);
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <planeGeometry args={[120, 120, 1, 1]} />
      <shaderMaterial
        vertexShader={GRID_VERTEX}
        fragmentShader={GRID_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function DataWakeParticles({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const count = 420;
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 28;
      arr[i * 3 + 1] = Math.random() * 6 + 0.1;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const p = scrollProgress.current;
    const pursuit = Math.sin(THREE.MathUtils.clamp((p - 0.12) / 0.45, 0, 1) * Math.PI);
    const speed = 2.0 + pursuit * 36.0;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let z = attr.getZ(i) - delta * speed;
      if (z < -30) z = 30;
      attr.setZ(i, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#7CE8DF" size={0.075} transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

function AgentConstellation({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const agentColors = ['#48B9AD', '#D59A54', '#77968A', '#7CE8DF', '#D75C60'];

  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollProgress.current;
    // Visible during Chapter 3 (Investigation) & Chapter 4 (Consensus)
    const visibility =
      THREE.MathUtils.clamp((p - 0.38) / 0.12, 0, 1) *
      (1 - THREE.MathUtils.clamp((p - 0.85) / 0.12, 0, 1));

    groupRef.current.visible = visibility > 0.02;
    groupRef.current.scale.setScalar(0.35 + visibility * 0.65);
    groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.25 + p * 2.2;
  });

  const radius = 3.2;
  return (
    <group ref={groupRef} position={[0, 1.35, 0]}>
      {agentColors.map((color, idx) => {
        const angle = (idx / agentColors.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        return (
          <group key={idx} position={[x, Math.sin(idx * 1.4) * 0.35, z]}>
            <mesh>
              <octahedronGeometry args={[0.16, 0]} />
              <meshBasicMaterial color={color} />
            </mesh>
            {/* Telemetry beam toward interceptor core */}
            <mesh
              position={[-x * 0.5, -0.35, -z * 0.5]}
              rotation={[0, -angle + Math.PI / 2, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.008, 0.008, radius, 8]} />
              <meshBasicMaterial color={color} transparent opacity={0.38} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function CameraChoreography({
  scrollProgress,
  mousePos,
  reducedMotion,
}: {
  scrollProgress: React.MutableRefObject<number>;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion?: boolean;
}) {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0.4, 0));

  const keyframes = useMemo(
    () => [
      { p: 0.0, pos: new THREE.Vector3(3.6, 1.25, 4.3), look: new THREE.Vector3(0, 0.35, 0.3) },
      { p: 0.28, pos: new THREE.Vector3(1.75, 1.1, -4.6), look: new THREE.Vector3(0, 0.4, 2.2) },
      { p: 0.55, pos: new THREE.Vector3(-4.1, 2.85, 2.7), look: new THREE.Vector3(0, 0.55, 0) },
      { p: 0.78, pos: new THREE.Vector3(0.3, 4.4, 5.1), look: new THREE.Vector3(0, 0.45, 0) },
      { p: 1.0, pos: new THREE.Vector3(0, 1.8, 9.2), look: new THREE.Vector3(0, 0.85, -3.5) },
    ],
    []
  );

  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(scrollProgress.current, 0, 1);

    let start = keyframes[0];
    let end = keyframes[keyframes.length - 1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (p >= keyframes[i].p && p <= keyframes[i + 1].p) {
        start = keyframes[i];
        end = keyframes[i + 1];
        break;
      }
    }

    const span = Math.max(end.p - start.p, 0.0001);
    const localT = THREE.MathUtils.smoothstep((p - start.p) / span, 0, 1);

    const desiredPos = new THREE.Vector3().lerpVectors(start.pos, end.pos, localT);
    const desiredLook = new THREE.Vector3().lerpVectors(start.look, end.look, localT);

    if (!reducedMotion) {
      desiredPos.x += mousePos.current.x * 0.45;
      desiredPos.y += mousePos.current.y * 0.25;
    }

    const damp = reducedMotion ? 1 : Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos, damp);
    targetLook.current.lerp(desiredLook, damp);
    camera.lookAt(targetLook.current);
  });

  return null;
}

export const CinematicScene: React.FC<CinematicSceneProps> = ({
  scrollProgress,
  mousePos,
  reducedMotion,
}) => {
  return (
    <SceneErrorBoundary
      fallback={
        <div className="w-full h-full bg-gradient-to-b from-[#0B0E11] via-[#10161C] to-[#0B0E11]" />
      }
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [3.6, 1.25, 4.3], fov: 42, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#0B0E11']} />
        <fog attach="fog" args={['#0B0E11', 12, 48]} />

        {/* Studio Rim & Key Lighting */}
        <ambientLight intensity={0.28} />
        <directionalLight position={[6, 10, 8]} intensity={1.8} color="#DCE8EA" />
        <directionalLight position={[-6, 4, -5]} intensity={1.1} color="#48B9AD" />
        <spotLight position={[0, 8, 2]} angle={0.45} penumbra={0.8} intensity={2.2} color="#7CE8DF" />

        <CameraChoreography
          scrollProgress={scrollProgress}
          mousePos={mousePos}
          reducedMotion={reducedMotion}
        />

        <InterceptorVehicle scrollProgress={scrollProgress} />
        <TelemetryGround scrollProgress={scrollProgress} />
        <DataWakeParticles scrollProgress={scrollProgress} />
        <AgentConstellation scrollProgress={scrollProgress} />

        <SceneErrorBoundary>
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.55} luminanceThreshold={0.78} mipmapBlur />
            <Vignette eskil={false} offset={0.22} darkness={0.58} />
          </EffectComposer>
        </SceneErrorBoundary>
      </Canvas>
    </SceneErrorBoundary>
  );
};
