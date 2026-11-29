import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface DeliberationMonolithProps {
  activeRole?: string | null;
  size?: number;
}

const AGENT_COORDINATES: Record<string, { hex: number; angle: number; label: string }> = {
  LeadSupervisor: { hex: 0xe5a93c, angle: 0, label: 'LEAD ORCHESTRATOR' },
  EmailHunter: { hex: 0xff6b35, angle: (Math.PI * 2) / 5, label: 'EMAIL INGESTION' },
  LogForensics: { hex: 0x10b981, angle: ((Math.PI * 2) / 5) * 2, label: 'LOG FORENSICS' },
  NetworkRecon: { hex: 0x00d2d3, angle: ((Math.PI * 2) / 5) * 3, label: 'NETWORK RECON' },
  RedTeamAdversary: { hex: 0xe03131, angle: ((Math.PI * 2) / 5) * 4, label: 'RED TEAM ADVERSARY' },
  BlueTeamCommander: { hex: 0xe5a93c, angle: 0, label: 'BLUE TEAM COMMAND' },
};

export default function DeliberationMonolith({
  activeRole,
  size = 280,
}: DeliberationMonolithProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const monolithMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const beamLineRef = useRef<THREE.Line | null>(null);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);

  // Update target rotation and color based on active agent
  useEffect(() => {
    const config = (activeRole && AGENT_COORDINATES[activeRole]) || AGENT_COORDINATES.LeadSupervisor;
    targetAngleRef.current = config.angle;

    if (monolithMatRef.current) {
      monolithMatRef.current.emissive.setHex(config.hex);
    }
  }, [activeRole]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Three.js Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 14, 30);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 2. Three-Point Tactical Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(15, 20, 15);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe5a93c, 0.8);
    fillLight.position.set(-15, -10, -10);
    scene.add(fillLight);

    // 3. Central Monolith Geometry (Dodecahedron with wireframe + solid core)
    const monolithGeo = new THREE.DodecahedronGeometry(6.5, 0);
    const monolithMat = new THREE.MeshStandardMaterial({
      color: 0x0c0e12,
      roughness: 0.25,
      metalness: 0.85,
      emissive: (activeRole && AGENT_COORDINATES[activeRole]?.hex) || 0xe5a93c,
      emissiveIntensity: 0.35,
    });
    monolithMatRef.current = monolithMat;
    const monolithMesh = new THREE.Mesh(monolithGeo, monolithMat);
    masterGroup.add(monolithMesh);

    // Outer Wireframe Cage
    const cageGeo = new THREE.IcosahedronGeometry(8.5, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    masterGroup.add(cageMesh);

    // 4. Perimeter Tactical Node Dais (5 Satellite Beacon Pips)
    const nodeGroup = new THREE.Group();
    masterGroup.add(nodeGroup);
    const SATELLITE_RADIUS = 13.5;

    Object.entries(AGENT_COORDINATES).forEach(([role, cfg]) => {
      if (role === 'BlueTeamCommander') return; // shares 0 rad with Lead
      const nodeGeo = new THREE.SphereGeometry(0.7, 12, 12);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: cfg.hex,
        transparent: true,
        opacity: 0.75,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.set(
        SATELLITE_RADIUS * Math.cos(cfg.angle),
        0,
        SATELLITE_RADIUS * Math.sin(cfg.angle)
      );
      nodeGroup.add(nodeMesh);
    });

    // 5. Active Telemetry Laser Conduit Line
    const beamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(SATELLITE_RADIUS, 0, 0),
    ]);
    const beamMat = new THREE.LineBasicMaterial({
      color: 0xe5a93c,
      transparent: true,
      opacity: 0.65,
    });
    const beamLine = new THREE.Line(beamGeo, beamMat);
    masterGroup.add(beamLine);
    beamLineRef.current = beamLine;

    // 6. Particle Field (Subterranean Dust Constellation)
    const pCount = 90;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 36;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.45,
      transparent: true,
      opacity: 0.25,
    });
    const pField = new THREE.Points(pGeo, pMat);
    masterGroup.add(pField);

    // 7. Render Loop with Smooth Inertial Rotation
    let animId: number;
    const animate = () => {
      // Smooth interpolation toward target angle
      currentAngleRef.current += (targetAngleRef.current - currentAngleRef.current) * 0.05;

      monolithMesh.rotation.y += 0.008;
      monolithMesh.rotation.x = Math.sin(Date.now() * 0.001) * 0.15;
      cageMesh.rotation.y -= 0.005;

      // Update beam endpoint to match currently active agent coordinate
      const activeAngle = currentAngleRef.current;
      const beamPos = beamGeo.attributes.position.array as Float32Array;
      beamPos[3] = SATELLITE_RADIUS * Math.cos(activeAngle);
      beamPos[4] = 0;
      beamPos[5] = SATELLITE_RADIUS * Math.sin(activeAngle);
      beamGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      monolithGeo.dispose();
      monolithMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center">
      <div ref={mountRef} className="cursor-grab active:cursor-grabbing" />
      <div className="absolute bottom-2 text-[9px] font-mono tracking-widest text-[#4B515E] uppercase pointer-events-none">
        3D SWARM DELIBERATION CORE
      </div>
    </div>
  );
}
