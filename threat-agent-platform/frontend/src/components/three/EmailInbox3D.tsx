import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EmailInbox3DProps {
  /** 0..1 normalized scroll progress across the 5 chapters */
  scrollProgress: React.MutableRefObject<number>;
}

const INBOX_VERTEX = /* glsl */ `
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

const INBOX_FRAGMENT = /* glsl */ `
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
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Subtle carbon-weave micro grid
    float weaveX = sin(vWorldPos.x * 42.0 + vWorldPos.z * 24.0);
    float weaveZ = cos(vWorldPos.z * 42.0 - vWorldPos.x * 24.0);
    float carbon = 0.5 + 0.5 * (weaveX * weaveZ);

    vec3 baseObsidian = mix(vec3(0.055, 0.045, 0.040), vec3(0.105, 0.088, 0.078), carbon * 0.35);

    // Studio key light from above-front
    vec3 L1 = normalize(vec3(0.4, 0.9, 0.6));
    float diff = max(dot(N, L1), 0.0);
    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0);

    // Telemetry scan pulse sweeping across the inbox (Kiln ember -> white-heat)
    float sweep = smoothstep(0.92, 1.0, sin(vWorldPos.z * 1.6 - uTime * (2.2 + uSpeed * 6.0)));
    vec3 emberGlow = vec3(0.88, 0.48, 0.24);
    vec3 amberGlow = vec3(0.96, 0.78, 0.42);
    vec3 alertRed = vec3(0.86, 0.30, 0.26);

    vec3 accent = mix(emberGlow, alertRed, uAlert * 0.65);

    vec3 color = baseObsidian
      + vec3(0.18, 0.15, 0.13) * diff * 0.55
      + vec3(0.92, 0.86, 0.78) * spec * 0.42
      + accent * fresnel * (0.55 + uSpeed * 0.65)
      + amberGlow * sweep * (0.18 + uSpeed * 0.45);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const EmailInbox3D: React.FC<EmailInbox3DProps> = ({ scrollProgress }) => {
  const groupRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const cardsRef = useRef<THREE.Group[]>([]);
  const sealRef = useRef<THREE.Group>(null);
  const packetsRef = useRef<THREE.Mesh[]>([]);
  const accentMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const inboxUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uAlert: { value: 0 },
    }),
    []
  );

  // Beveled inbox tray base geometry
  const trayGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const w = 1.65;
    const h = 0.22;
    shape.moveTo(-w, 0);
    shape.lineTo(w, 0);
    shape.lineTo(w - 0.14, h);
    shape.lineTo(-w + 0.14, h);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      steps: 4,
      depth: 2.35,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    geo.translate(0, 0, -1.175);
    return geo;
  }, []);

  // Triangular envelope top flap geometry (hinged at y=0)
  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.38, 0);
    shape.lineTo(1.38, 0);
    shape.lineTo(0, -0.95);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      steps: 1,
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.025);
    return geo;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const p = THREE.MathUtils.clamp(scrollProgress.current, 0, 1);

    // Activity peaks in Chapter 2 (0.20 -> 0.48), alerts rise in middle chapters (0.35 -> 0.72)
    const activityCurve = Math.sin(THREE.MathUtils.clamp((p - 0.12) / 0.45, 0, 1) * Math.PI);
    const speedFactor = THREE.MathUtils.clamp(activityCurve * 1.15, 0.08, 1.0);
    const alertFactor =
      THREE.MathUtils.clamp((p - 0.35) / 0.25, 0, 1) *
      (1 - THREE.MathUtils.clamp((p - 0.72) / 0.18, 0, 1));

    inboxUniforms.uTime.value = t;
    inboxUniforms.uSpeed.value = speedFactor;
    inboxUniforms.uAlert.value = alertFactor;

    // Smooth hover, tilt, and scroll-driven yaw so the inbox moves dynamically while scrolling
    if (groupRef.current) {
      const targetRotY = Math.sin(p * Math.PI * 2.0) * 0.28 + Math.sin(t * 0.5) * 0.04;
      const targetRotX = -0.06 + activityCurve * 0.08 + Math.cos(t * 1.1) * 0.015;
      const targetRotZ = Math.sin(t * 0.7) * 0.02 + activityCurve * Math.sin(p * Math.PI * 3) * 0.04;
      const targetY = 0.18 + Math.sin(t * 1.6) * 0.035;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 4.5);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, delta * 4.5);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, delta * 4.5);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, delta * 4.5);
    }

    // Open the envelope flap smoothly as the user scrolls past the intro
    if (flapRef.current) {
      const openProgress = THREE.MathUtils.smoothstep(p, 0.06, 0.42);
      const targetFlapRot = -openProgress * (Math.PI * 0.78);
      flapRef.current.rotation.x = THREE.MathUtils.lerp(flapRef.current.rotation.x, targetFlapRot, delta * 5);
    }

    // Lift and fan out the email message cards inside the inbox
    const cardReveal = THREE.MathUtils.smoothstep(p, 0.14, 0.65);
    cardsRef.current.forEach((card, idx) => {
      if (!card) return;
      const baseLift = cardReveal * (0.45 + idx * 0.34);
      const floatOffset = Math.sin(t * 1.8 + idx * 1.2) * 0.03;
      const targetY = 0.65 + baseLift + floatOffset;
      const targetZ = -0.2 + idx * 0.18 + cardReveal * (idx - 1) * 0.12;
      const targetRotX = cardReveal * (idx - 1) * -0.06;

      card.position.y = THREE.MathUtils.lerp(card.position.y, targetY, delta * 5);
      card.position.z = THREE.MathUtils.lerp(card.position.z, targetZ, delta * 5);
      card.rotation.x = THREE.MathUtils.lerp(card.rotation.x, targetRotX, delta * 5);
    });

    // Rotate & pulse the holographic security shield badge
    if (sealRef.current) {
      sealRef.current.rotation.y = t * 0.9 + p * Math.PI * 2;
      const pulse = 1 + Math.sin(t * 4) * 0.04 + alertFactor * 0.12;
      sealRef.current.scale.setScalar(pulse);
    }

    // Shift accent color between Kiln ember and oxblood alert
    if (accentMatRef.current) {
      const ember = new THREE.Color('#E88D4F');
      const oxblood = new THREE.Color('#D6453A');
      accentMatRef.current.color.lerpColors(ember, oxblood, alertFactor);
    }

    // Animate incoming email data packets gliding into the inbox
    packetsRef.current.forEach((pkt, idx) => {
      if (!pkt) return;
      const cycle = ((t * (0.45 + speedFactor * 0.85) + idx * 0.25) % 1);
      pkt.position.z = 4.2 - cycle * 4.2;
      pkt.position.y = 0.75 + Math.sin(cycle * Math.PI) * 0.45 + (idx - 1.5) * 0.12;
      pkt.position.x = Math.sin(cycle * Math.PI * 2 + idx) * (0.65 - cycle * 0.45);
      pkt.rotation.y = t * 1.5 + idx;
      pkt.rotation.x = Math.sin(t + idx) * 0.2;
      const scale = 0.85 + Math.sin(cycle * Math.PI) * 0.3;
      pkt.scale.setScalar(scale);
    });
  });

  const cardConfigs = [
    { color: '#E88D4F', badgeColor: '#F3C86A', width: 2.35 },
    { color: '#D6453A', badgeColor: '#F07167', width: 2.45 }, // Suspicious phishing payload card
    { color: '#E88D4F', badgeColor: '#F3C86A', width: 2.25 },
  ];

  return (
    <group ref={groupRef} position={[0, 0.18, 0]}>
      {/* Obsidian Inbox Tray Base */}
      <mesh geometry={trayGeo} position={[0, -0.05, 0]} castShadow receiveShadow>
        <shaderMaterial
          vertexShader={INBOX_VERTEX}
          fragmentShader={INBOX_FRAGMENT}
          uniforms={inboxUniforms}
        />
      </mesh>

      {/* Glowing Tray Rim Rails */}
      {[-1.56, 1.56].map((x, idx) => (
        <mesh key={`rail-${idx}`} position={[x, 0.18, 0]}>
          <boxGeometry args={[0.04, 0.04, 2.38]} />
          <meshBasicMaterial color="#E88D4F" />
        </mesh>
      ))}
      <mesh position={[0, 0.18, 1.18]}>
        <boxGeometry args={[3.14, 0.04, 0.04]} />
        <meshBasicMaterial ref={accentMatRef} color="#F3C86A" />
      </mesh>

      {/* Main 3D Envelope Body */}
      <group position={[0, 0.72, 0]}>
        {/* Back Wall */}
        <mesh position={[0, 0, -0.32]} castShadow receiveShadow>
          <boxGeometry args={[2.82, 1.55, 0.08]} />
          <shaderMaterial
            vertexShader={INBOX_VERTEX}
            fragmentShader={INBOX_FRAGMENT}
            uniforms={inboxUniforms}
          />
        </mesh>

        {/* Front Pocket Wall */}
        <mesh position={[0, -0.1, 0.32]} castShadow receiveShadow>
          <boxGeometry args={[2.82, 1.35, 0.08]} />
          <shaderMaterial
            vertexShader={INBOX_VERTEX}
            fragmentShader={INBOX_FRAGMENT}
            uniforms={inboxUniforms}
          />
        </mesh>

        {/* Side Gussets */}
        {[-1.37, 1.37].map((x, idx) => (
          <mesh key={`side-${idx}`} position={[x, -0.05, 0]}>
            <boxGeometry args={[0.08, 1.45, 0.68]} />
            <meshStandardMaterial color="#12171C" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}

        {/* Bottom Floor of Envelope */}
        <mesh position={[0, -0.74, 0]}>
          <boxGeometry args={[2.82, 0.08, 0.68]} />
          <meshStandardMaterial color="#12171C" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Envelope Front Diagonal Trim Lines */}
        <mesh position={[-0.68, 0.12, 0.37]} rotation={[0, 0, -0.58]}>
          <boxGeometry args={[1.55, 0.025, 0.02]} />
          <meshBasicMaterial color="#E88D4F" />
        </mesh>
        <mesh position={[0.68, 0.12, 0.37]} rotation={[0, 0, 0.58]}>
          <boxGeometry args={[1.55, 0.025, 0.02]} />
          <meshBasicMaterial color="#E88D4F" />
        </mesh>

        {/* Hinged Envelope Top Flap */}
        <group ref={flapRef} position={[0, 0.77, -0.28]}>
          <mesh geometry={flapGeo} castShadow>
            <shaderMaterial
              vertexShader={INBOX_VERTEX}
              fragmentShader={INBOX_FRAGMENT}
              uniforms={inboxUniforms}
            />
          </mesh>
          {/* Glowing Flap Edge */}
          <mesh position={[-0.68, -0.47, 0.04]} rotation={[0, 0, 0.6]}>
            <boxGeometry args={[1.64, 0.025, 0.02]} />
            <meshBasicMaterial color="#F3C86A" />
          </mesh>
          <mesh position={[0.68, -0.47, 0.04]} rotation={[0, 0, -0.6]}>
            <boxGeometry args={[1.64, 0.025, 0.02]} />
            <meshBasicMaterial color="#F3C86A" />
          </mesh>
        </group>
      </group>

      {/* Floating Email Message Cards Inside the Inbox */}
      {cardConfigs.map((cfg, idx) => (
        <group
          key={`mail-card-${idx}`}
          ref={(el) => {
            if (el) cardsRef.current[idx] = el;
          }}
          position={[0, 0.65, -0.15 + idx * 0.15]}
        >
          {/* Card Backing */}
          <mesh castShadow>
            <boxGeometry args={[cfg.width, 1.05, 0.035]} />
            <meshPhysicalMaterial
              color="#0E151B"
              metalness={0.75}
              roughness={0.18}
              clearcoat={0.9}
              transparent
              opacity={0.94}
            />
          </mesh>
          {/* Glowing Header Bar */}
          <mesh position={[0, 0.38, 0.022]}>
            <boxGeometry args={[cfg.width - 0.18, 0.1, 0.015]} />
            <meshBasicMaterial color={cfg.badgeColor} />
          </mesh>
          {/* Simulated Text Lines */}
          <mesh position={[-0.25, 0.14, 0.022]}>
            <boxGeometry args={[cfg.width * 0.62, 0.04, 0.01]} />
            <meshBasicMaterial color="#64748B" transparent opacity={0.7} />
          </mesh>
          <mesh position={[-0.38, -0.02, 0.022]}>
            <boxGeometry args={[cfg.width * 0.48, 0.04, 0.01]} />
            <meshBasicMaterial color="#475569" transparent opacity={0.6} />
          </mesh>
          {/* Threat / Verified Indicator Strip */}
          <mesh position={[0, -0.32, 0.022]}>
            <boxGeometry args={[cfg.width - 0.24, 0.06, 0.015]} />
            <meshBasicMaterial color={cfg.color} />
          </mesh>
        </group>
      ))}

      {/* Holographic Security Seal Badge */}
      <group ref={sealRef} position={[0, 0.62, 0.56]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.04, 6]} />
          <meshStandardMaterial color="#162028" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.26, 0.018, 12, 32]} />
          <meshBasicMaterial color="#F3C86A" />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshBasicMaterial color="#E88D4F" wireframe />
        </mesh>
      </group>

      {/* Incoming Email Telemetry Packets Gliding Into the Inbox */}
      {[0, 1, 2, 3].map((idx) => (
        <mesh
          key={`packet-${idx}`}
          ref={(el) => {
            if (el) packetsRef.current[idx] = el;
          }}
          position={[0, 0.8, 3.0 - idx * 0.9]}
        >
          <boxGeometry args={[0.22, 0.14, 0.04]} />
          <meshBasicMaterial color={idx === 1 ? '#D6453A' : '#F3C86A'} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export default EmailInbox3D;
