import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface AgentNodeInfo {
  name: string;
  role: string;
  color: number;
  angle: number;
  radius: number;
  stageIndex: number;
}

interface MultiAgentCooperativeMeshProps {
  currentStage: number;
  onSelectStage: (stageIndex: number) => void;
  consensusScore?: number;
}

export const MultiAgentCooperativeMesh: React.FC<MultiAgentCooperativeMeshProps> = ({
  currentStage,
  onSelectStage,
  consensusScore = 96,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 360;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101316, 0.045);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3.6, 9.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Lighting Rig (Obsidian Lighting)
    const ambientLight = new THREE.AmbientLight(0x222B30, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x48B9AD, 2.5);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x77968A, 1.2);
    fillLight.position.set(-5, -2, -3);
    scene.add(fillLight);

    const coreLight = new THREE.PointLight(0x48B9AD, 4.0, 12);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // 3. Central Incident Synthesis Core
    const coreGroup = new THREE.Group();

    // Central Sphere Core (Deep Graphite)
    const coreGeo = new THREE.SphereGeometry(0.9, 32, 32);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1B2428,
      metalness: 0.9,
      roughness: 0.2,
      emissive: 0x48B9AD,
      emissiveIntensity: 0.15,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Outer Geodesic Wireframe Shell
    const shellGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x48B9AD,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    coreGroup.add(shellMesh);

    // Rotating Consensus Equator Ring
    const ringGeo = new THREE.RingGeometry(1.4, 1.5, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x77968A,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    coreGroup.add(ringMesh);

    scene.add(coreGroup);

    // 4. Five Neural Agent Satellite Nodes
    const agentConfigs: AgentNodeInfo[] = [
      { name: 'Email Hunter', role: 'Ingress Vector', color: 0xD59A54, angle: (0 * 2 * Math.PI) / 5 - Math.PI / 2, radius: 3.2, stageIndex: 0 },
      { name: 'Network Recon', role: 'C2 Ballistics', color: 0x48B9AD, angle: (1 * 2 * Math.PI) / 5 - Math.PI / 2, radius: 3.2, stageIndex: 1 },
      { name: 'Log Forensics', role: 'System Traversal', color: 0x77968A, angle: (2 * 2 * Math.PI) / 5 - Math.PI / 2, radius: 3.2, stageIndex: 2 },
      { name: 'Coordinator Swarm', role: 'Consensus Synthesis', color: 0x48B9AD, angle: (3 * 2 * Math.PI) / 5 - Math.PI / 2, radius: 3.2, stageIndex: 3 },
      { name: 'Red Team Validator', role: 'Exploit Validation', color: 0xD75C60, angle: (4 * 2 * Math.PI) / 5 - Math.PI / 2, radius: 3.2, stageIndex: 4 },
    ];

    const agentMeshes: { group: THREE.Group; line: THREE.Line; info: AgentNodeInfo }[] = [];

    agentConfigs.forEach((info) => {
      const x = Math.cos(info.angle) * info.radius;
      const z = Math.sin(info.angle) * info.radius;

      const group = new THREE.Group();
      group.position.set(x, 0, z);

      // Node Body
      const nodeGeo = new THREE.SphereGeometry(0.32, 24, 24);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: info.color,
        metalness: 0.8,
        roughness: 0.25,
        emissive: info.color,
        emissiveIntensity: 0.3,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      group.add(nodeMesh);

      // Node Orbital Ring
      const nodeRingGeo = new THREE.RingGeometry(0.42, 0.46, 24);
      const nodeRingMat = new THREE.MeshBasicMaterial({
        color: info.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const nodeRing = new THREE.Mesh(nodeRingGeo, nodeRingMat);
      nodeRing.rotation.x = Math.PI / 2;
      group.add(nodeRing);

      scene.add(group);

      // Active Telemetry Data Beam to Core
      const linePoints = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, 0, z)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
      const lineMat = new THREE.LineBasicMaterial({
        color: info.color,
        transparent: true,
        opacity: 0.45,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);

      agentMeshes.push({ group, line, info });
    });

    // 5. Ambient Atmospheric Particles
    const pCount = 180;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);

    for (let i = 0; i < pCount; i++) {
      const radius = 2.0 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 2.8;

      pPos[i * 3] = Math.cos(theta) * radius;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = Math.sin(theta) * radius;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x48B9AD,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
    });
    const pSystem = new THREE.Points(pGeo, pMat);
    scene.add(pSystem);

    // 6. Interactive Raycasting for Hover & Click
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / width) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / height) * 2 - 1);

      raycaster.setFromCamera(mouse, camera);

      let found = false;
      for (const item of agentMeshes) {
        const intersects = raycaster.intersectObjects(item.group.children);
        if (intersects.length > 0) {
          setHoveredAgent(`${item.info.name} (${item.info.role})`);
          found = true;
          break;
        }
      }
      if (!found) setHoveredAgent(null);
    };

    const handleClick = () => {
      raycaster.setFromCamera(mouse, camera);
      for (const item of agentMeshes) {
        const intersects = raycaster.intersectObjects(item.group.children);
        if (intersects.length > 0) {
          onSelectStage(item.info.stageIndex);
          break;
        }
      }
    };

    container.addEventListener('mousemove', handlePointerMove);
    container.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 800;
      height = container.clientHeight || 360;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 7. Animation Loop
    let animId: number;
    let angleOffset = 0;

    const animate = () => {
      angleOffset += 0.003;

      // Rotate Central Core
      coreGroup.rotation.y += 0.005;
      shellMesh.rotation.x += 0.004;
      shellMesh.rotation.y += 0.006;
      ringMesh.rotation.z += 0.008;

      // Subtle breathing scale on active stage
      coreMesh.scale.setScalar(0.95 + Math.sin(Date.now() * 0.003) * 0.05);

      // Rotate Satellites slightly and bob
      agentMeshes.forEach((item, idx) => {
        const currentAngle = item.info.angle + angleOffset;
        const x = Math.cos(currentAngle) * item.info.radius;
        const z = Math.sin(currentAngle) * item.info.radius;
        const y = Math.sin(Date.now() * 0.002 + idx) * 0.15;

        item.group.position.set(x, y, z);
        item.group.rotation.y += 0.01;

        // Highlight active stage node
        const isActive = item.info.stageIndex === currentStage;
        item.group.scale.setScalar(isActive ? 1.35 : 1.0);

        // Update Line
        const positions = item.line.geometry.attributes.position.array as Float32Array;
        positions[3] = x;
        positions[4] = y;
        positions[5] = z;
        item.line.geometry.attributes.position.needsUpdate = true;
      });

      // Rotate particles
      pSystem.rotation.y += 0.001;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousemove', handlePointerMove);
      container.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [currentStage, onSelectStage]);

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] bg-[#101316] rounded-2xl overflow-hidden border border-[#28353D] shadow-obsidianLg">
      {/* HUD Telemetry Overlay */}
      <div className="absolute top-4 left-5 right-5 z-10 flex items-center justify-between font-mono text-xs text-[#E7E5DE] pointer-events-none">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-pulse" />
          <span className="font-semibold tracking-wider uppercase text-[11px] sm:text-xs text-[#E7E5DE]">
            NEURAL CONSENSUS MESH // INC-2026-98124
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] bg-[#151B1F] text-[#48B9AD] border border-[#28353D] hidden sm:inline">
            5 NODES COOPERATING
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[#9BA6A3]">
            Accord: <strong className="text-[#48B9AD]">{consensusScore}%</strong>
          </span>
        </div>
      </div>

      {/* WebGL Canvas */}
      <div ref={mountRef} className="absolute inset-0 cursor-pointer" />

      {/* Interactive Tooltip on Node Hover */}
      {hoveredAgent && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-lg bg-[#151B1F]/90 border border-[#48B9AD] text-xs font-mono text-[#E7E5DE] shadow-tealGlow backdrop-blur-sm pointer-events-none animate-in fade-in zoom-in-95 duration-100">
          <span className="text-[#48B9AD]">Agent Selected:</span> {hoveredAgent} (Click to focus stage)
        </div>
      )}

      {/* Bottom Stage Status */}
      <div className="absolute bottom-3 left-5 right-5 z-10 flex items-center justify-between font-mono text-[11px] text-[#9BA6A3] border-t border-[#28353D]/80 pt-2.5 pointer-events-none">
        <span className="text-[10px] sm:text-[11px]">
          Click agent satellite to pivot deliberation focus
        </span>
        <span className="text-[10px] text-[#77968A] uppercase tracking-wider hidden sm:inline">
          REAL-TIME ADVERSARIAL VALIDATION ACTIVE
        </span>
      </div>
    </div>
  );
};

export default MultiAgentCooperativeMesh;
