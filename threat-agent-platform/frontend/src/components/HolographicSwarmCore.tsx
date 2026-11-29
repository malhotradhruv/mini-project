import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HolographicSwarmCoreProps {
  activeRole?: string | null;
  size?: number;
}

const ROLE_HEX_COLORS: Record<string, number> = {
  LeadSupervisor: 0xa855f7, // Amethyst
  EmailHunter: 0xf97316,    // Terracotta
  LogForensics: 0x10b981,   // Matcha
  NetworkRecon: 0xf59e0b,   // Citron
  RedTeamAdversary: 0xff1744,// Vermilion
  BlueTeamCommander: 0xfacc15,// Champagne
};

export const HolographicSwarmCore: React.FC<HolographicSwarmCoreProps> = ({
  activeRole,
  size = 130,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const coreMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const ringMatRef = useRef<THREE.PointsMaterial | null>(null);

  // Dynamic color shift on agent role change
  useEffect(() => {
    const targetHex = (activeRole && ROLE_HEX_COLORS[activeRole]) || 0xa855f7;
    if (coreMatRef.current) {
      coreMatRef.current.color.setHex(targetHex);
    }
    if (ringMatRef.current) {
      ringMatRef.current.color.setHex(targetHex);
    }
  }, [activeRole]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 32;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // 2. Outer Wireframe Icosahedron
    const outerGeo = new THREE.IcosahedronGeometry(11, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x6b21a8,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    group.add(outerMesh);

    // 3. Inner Glowing Geometric Core
    const innerGeo = new THREE.OctahedronGeometry(6.5, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: (activeRole && ROLE_HEX_COLORS[activeRole]) || 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    coreMatRef.current = innerMat;
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerMesh);

    // 4. Orbiting Particle Ring (Torus)
    const torusCount = 180;
    const torusGeo = new THREE.BufferGeometry();
    const torusPos = new Float32Array(torusCount * 3);

    for (let i = 0; i < torusCount; i++) {
      const u = (i / torusCount) * Math.PI * 2;
      const r = 15;
      torusPos[i * 3] = r * Math.cos(u);
      torusPos[i * 3 + 1] = (Math.sin(u * 3) * 2.5);
      torusPos[i * 3 + 2] = r * Math.sin(u);
    }

    torusGeo.setAttribute('position', new THREE.BufferAttribute(torusPos, 3));
    const torusMat = new THREE.PointsMaterial({
      color: (activeRole && ROLE_HEX_COLORS[activeRole]) || 0xf59e0b,
      size: 1.4,
      transparent: true,
      opacity: 0.75,
    });
    ringMatRef.current = torusMat;
    const torusPoints = new THREE.Points(torusGeo, torusMat);
    group.add(torusPoints);

    // 5. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Outer rotates clockwise
      outerMesh.rotation.x += delta * 0.4;
      outerMesh.rotation.y += delta * 0.6;

      // Inner counter-rotates
      innerMesh.rotation.x -= delta * 0.8;
      innerMesh.rotation.z += delta * 0.7;

      // Pulse inner core scale
      const pulse = 1 + Math.sin(elapsed * 4) * 0.12;
      innerMesh.scale.set(pulse, pulse, pulse);

      // Torus orbit precession
      torusPoints.rotation.y += delta * 1.1;
      torusPoints.rotation.x = Math.sin(elapsed * 0.5) * 0.3;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [size]);

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className="flex items-center justify-center select-none pointer-events-none"
    />
  );
};

export default HolographicSwarmCore;
