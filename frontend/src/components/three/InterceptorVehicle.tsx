import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface InterceptorVehicleProps {
  /** 0..1 normalized scroll progress across the 5 chapters */
  scrollProgress: React.MutableRefObject<number>;
}

const FUSELAGE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPosition = viewMatrix * worldPosition;
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FUSELAGE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uAlert;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

    // Subtle carbon-weave micro grid
    float weaveX = sin(vWorldPos.x * 48.0 + vWorldPos.z * 24.0);
    float weaveZ = cos(vWorldPos.z * 48.0 - vWorldPos.x * 24.0);
    float carbon = 0.5 + 0.5 * (weaveX * weaveZ);

    vec3 baseObsidian = mix(vec3(0.045, 0.055, 0.068), vec3(0.085, 0.105, 0.125), carbon * 0.35);

    // Studio key light from above-front
    vec3 L1 = normalize(vec3(0.4, 0.9, 0.6));
    float diff = max(dot(N, L1), 0.0);
    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0);

    // Telemetry pulse sweeping along Z axis
    float sweep = smoothstep(0.92, 1.0, sin(vWorldPos.z * 1.4 - uTime * (2.5 + uSpeed * 7.0)));
    vec3 tealGlow = vec3(0.28, 0.72, 0.68);
    vec3 cyanGlow = vec3(0.49, 0.91, 0.87);
    vec3 alertRed = vec3(0.84, 0.36, 0.38);

    vec3 accent = mix(tealGlow, alertRed, uAlert * 0.55);

    vec3 color = baseObsidian
      + vec3(0.16, 0.20, 0.23) * diff * 0.55
      + vec3(0.75, 0.86, 0.90) * spec * 0.45
      + accent * fresnel * (0.55 + uSpeed * 0.65)
      + cyanGlow * sweep * (0.18 + uSpeed * 0.45);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const InterceptorVehicle: React.FC<InterceptorVehicleProps> = ({ scrollProgress }) => {
  const groupRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group[]>([]);
  const trailsRef = useRef<THREE.Mesh[]>([]);
  const thrusterRef = useRef<THREE.Mesh>(null);

  const fuselageUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uAlert: { value: 0 },
    }),
    []
  );

  // Sculpted main monocoque body profile
  const monocoqueGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.12);
    shape.lineTo(0.32, 0.14);
    shape.quadraticCurveTo(0.44, 0.24, 0.36, 0.44);
    shape.quadraticCurveTo(0.18, 0.58, 0, 0.62);
    shape.quadraticCurveTo(-0.18, 0.58, -0.36, 0.44);
    shape.quadraticCurveTo(-0.44, 0.24, -0.32, 0.14);
    shape.closePath();

    const extrudeSettings = {
      steps: 16,
      depth: 3.4,
      bevelEnabled: true,
      bevelThickness: 0.28,
      bevelSize: 0.12,
      bevelSegments: 6,
    };
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.translate(0, -0.1, -1.7);
    return geo;
  }, []);

  // Tapered aerodynamic nosecone
  const noseGeo = useMemo(() => {
    const geo = new THREE.ConeGeometry(0.34, 2.2, 24, 1);
    geo.rotateX(Math.PI / 2);
    geo.scale(1.05, 0.46, 1.0);
    return geo;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const p = scrollProgress.current;

    // Speed peaks in Chapter 2 (The Pursuit: 0.20 -> 0.48), decelerates for Investigation (0.5 -> 0.85)
    const pursuitCurve = Math.sin(THREE.MathUtils.clamp((p - 0.15) / 0.4, 0, 1) * Math.PI);
    const speedFactor = THREE.MathUtils.clamp(pursuitCurve * 1.15, 0.05, 1.0);
    const alertFactor = THREE.MathUtils.clamp((p - 0.35) / 0.25, 0, 1) * (1 - THREE.MathUtils.clamp((p - 0.72) / 0.18, 0, 1));

    fuselageUniforms.uTime.value = t;
    fuselageUniforms.uSpeed.value = speedFactor;
    fuselageUniforms.uAlert.value = alertFactor;

    if (groupRef.current) {
      // Subtle aerodynamic suspension hover + banking
      const bank = Math.sin(t * 0.8) * 0.025 + pursuitCurve * Math.sin(p * Math.PI * 3) * 0.06;
      const pitch = -speedFactor * 0.035 + Math.cos(t * 1.3) * 0.008;
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, bank, delta * 5);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, pitch, delta * 5);
      groupRef.current.position.y = Math.sin(t * 1.8) * 0.025 + 0.04;
    }

    // Spin wheels proportionally to speedFactor
    wheelsRef.current.forEach((wheel) => {
      if (wheel) {
        wheel.rotation.x += delta * (2.5 + speedFactor * 28.0);
      }
    });

    // Stretch light-trail ribbons during pursuit
    trailsRef.current.forEach((trail) => {
      if (trail) {
        const targetScaleZ = 0.4 + speedFactor * 3.8;
        trail.scale.z = THREE.MathUtils.lerp(trail.scale.z, targetScaleZ, delta * 6);
        const mat = trail.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.15 + speedFactor * 0.65;
      }
    });

    if (thrusterRef.current) {
      const pulse = 1 + Math.sin(t * 12) * 0.08 + speedFactor * 0.45;
      thrusterRef.current.scale.setScalar(pulse);
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.95, 0.32, 1.55],  // Front Left
    [0.95, 0.32, 1.55],   // Front Right
    [-1.02, 0.36, -1.35], // Rear Left
    [1.02, 0.36, -1.35],  // Rear Right
  ];

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Main Carbon-Obsidian Monocoque */}
      <mesh geometry={monocoqueGeo} castShadow receiveShadow>
        <shaderMaterial
          vertexShader={FUSELAGE_VERTEX}
          fragmentShader={FUSELAGE_FRAGMENT}
          uniforms={fuselageUniforms}
        />
      </mesh>

      {/* Aerodynamic Nosecone */}
      <mesh geometry={noseGeo} position={[0, 0.22, 2.35]} castShadow>
        <shaderMaterial
          vertexShader={FUSELAGE_VERTEX}
          fragmentShader={FUSELAGE_FRAGMENT}
          uniforms={fuselageUniforms}
        />
      </mesh>

      {/* Halo-Inspired Tinted Canopy */}
      <mesh position={[0, 0.56, 0.25]} scale={[0.72, 0.45, 1.85]}>
        <sphereGeometry args={[0.45, 32, 24]} />
        <meshPhysicalMaterial
          color="#090D11"
          metalness={0.85}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.05}
          reflectivity={1}
        />
      </mesh>

      {/* Halo Titanium Arch */}
      <mesh position={[0, 0.62, 0.45]} rotation={[Math.PI * 0.42, 0, 0]}>
        <torusGeometry args={[0.34, 0.032, 16, 32, Math.PI]} />
        <meshStandardMaterial color="#8E9B99" metalness={0.92} roughness={0.22} />
      </mesh>

      {/* Sculpted Sidepods */}
      {[-0.58, 0.58].map((x, idx) => (
        <group key={`sidepod-${idx}`} position={[x, 0.28, -0.15]}>
          <mesh scale={[0.42, 0.32, 1.85]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#12171C" metalness={0.8} roughness={0.28} />
          </mesh>
          {/* Glowing Teal Intake Accent */}
          <mesh position={[0, 0.02, 0.94]}>
            <boxGeometry args={[0.28, 0.14, 0.04]} />
            <meshBasicMaterial color="#48B9AD" />
          </mesh>
        </group>
      ))}

      {/* Multi-Element Front Aero Wing */}
      <group position={[0, 0.12, 3.05]}>
        <mesh>
          <boxGeometry args={[2.15, 0.04, 0.46]} />
          <meshStandardMaterial color="#161C22" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.06, -0.12]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[2.05, 0.025, 0.22]} />
          <meshStandardMaterial color="#242F38" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Front Wing Endplates + Cyan Sensor Strips */}
        {[-1.08, 1.08].map((x, idx) => (
          <group key={`front-plate-${idx}`} position={[x, 0.08, 0]}>
            <mesh>
              <boxGeometry args={[0.03, 0.22, 0.54]} />
              <meshStandardMaterial color="#8E9B99" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.04, 0.12]}>
              <boxGeometry args={[0.04, 0.025, 0.32]} />
              <meshBasicMaterial color="#7CE8DF" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Dorsal Spine Fin */}
      <mesh position={[0, 0.66, -0.95]}>
        <boxGeometry args={[0.03, 0.36, 1.45]} />
        <meshStandardMaterial color="#151B20" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Twin-Plane Rear DRS Stabilizer Wing */}
      <group position={[0, 0.92, -1.85]}>
        <mesh>
          <boxGeometry args={[1.85, 0.04, 0.42]} />
          <meshStandardMaterial color="#14191E" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.12, -0.08]} rotation={[-0.24, 0, 0]}>
          <boxGeometry args={[1.82, 0.03, 0.24]} />
          <meshStandardMaterial color="#242F38" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Wing Uprights */}
        {[-0.45, 0.45].map((x, i) => (
          <mesh key={`upright-${i}`} position={[x, -0.28, 0]}>
            <boxGeometry args={[0.03, 0.55, 0.22]} />
            <meshStandardMaterial color="#657370" metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        {/* Endplates */}
        {[-0.94, 0.94].map((x, i) => (
          <mesh key={`rear-plate-${i}`} position={[x, -0.05, 0]}>
            <boxGeometry args={[0.03, 0.34, 0.52]} />
            <meshStandardMaterial color="#8E9B99" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Rear Telemetry Plasma Thruster */}
      <mesh ref={thrusterRef} position={[0, 0.34, -1.92]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.18, 24]} />
        <meshBasicMaterial color="#7CE8DF" />
      </mesh>

      {/* Twin Aerodynamic Light-Trail Ribbons */}
      {[-0.92, 0.92].map((x, idx) => (
        <mesh
          key={`trail-${idx}`}
          ref={(el) => {
            if (el) trailsRef.current[idx] = el;
          }}
          position={[x, 0.22, -2.8]}
        >
          <boxGeometry args={[0.035, 0.025, 2.2]} />
          <meshBasicMaterial color="#48B9AD" transparent opacity={0.45} />
        </mesh>
      ))}

      {/* Precision Racing Wheels + Holographic Hub Rings */}
      {wheelPositions.map((pos, idx) => (
        <group
          key={`wheel-${idx}`}
          position={pos}
          ref={(el) => {
            if (el) wheelsRef.current[idx] = el;
          }}
        >
          {/* Tire */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.36, 32]} />
            <meshStandardMaterial color="#0E1114" roughness={0.78} metalness={0.15} />
          </mesh>
          {/* Titanium Rim */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.21, 0.21, 0.37, 24]} />
            <meshStandardMaterial color="#5C6A68" metalness={0.92} roughness={0.22} />
          </mesh>
          {/* Glowing Telemetry Tire Ring */}
          <mesh rotation={[0, Math.PI / 2, 0]} position={[pos[0] < 0 ? -0.19 : 0.19, 0, 0]}>
            <ringGeometry args={[0.22, 0.245, 32]} />
            <meshBasicMaterial color="#48B9AD" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Subtle Ground-Effect Underglow */}
      <pointLight position={[0, 0.1, 0.4]} color="#48B9AD" intensity={2.2} distance={4.5} />
    </group>
  );
};
