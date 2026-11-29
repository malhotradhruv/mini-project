import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ObsidianTelemetryCoreProps {
  isAccelerating?: boolean;
  onTelemetryUpdate?: (speed: number) => void;
  className?: string;
}

export const ObsidianTelemetryCore: React.FC<ObsidianTelemetryCoreProps> = ({
  isAccelerating = false,
  onTelemetryUpdate,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [telemetrySpeed, setTelemetrySpeed] = useState<number>(1420);
  const [boostActive, setBoostActive] = useState<boolean>(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 900;
    let height = container.clientHeight || 420;

    // 1. Scene, Camera, WebGLRenderer with Fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101316, 0.04);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(0, 2.8, 8.5);
    camera.lookAt(0, 0.4, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 2. Sophisticated Lighting System (Obsidian Palette)
    const ambientLight = new THREE.AmbientLight(0x222B30, 1.2);
    scene.add(ambientLight);

    const mainKeyLight = new THREE.DirectionalLight(0x48B9AD, 2.8);
    mainKeyLight.position.set(4, 8, 6);
    scene.add(mainKeyLight);

    const rimLight = new THREE.DirectionalLight(0x77968A, 1.5);
    rimLight.position.set(-6, -2, -4);
    scene.add(rimLight);

    const thrusterGlow = new THREE.PointLight(0x48B9AD, 4.0, 15);
    thrusterGlow.position.set(0, 0, -2);
    scene.add(thrusterGlow);

    // 3. Ground Velocity Coordinate Lattice
    const gridHelper = new THREE.GridHelper(80, 48, 0x48B9AD, 0x222B30);
    gridHelper.position.y = -1.4;
    scene.add(gridHelper);

    // Secondary fine lattice plane
    const fineGrid = new THREE.GridHelper(80, 96, 0x1B2428, 0x151B1F);
    fineGrid.position.y = -1.42;
    scene.add(fineGrid);

    // 4. Central Aerodynamic Obsidian Interceptor Vehicle
    const interceptorGroup = new THREE.Group();

    // Central Fuselage Dart (Graphite Obsidian Finish)
    const bodyGeo = new THREE.ConeGeometry(0.75, 3.4, 5);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1B2428,
      metalness: 0.88,
      roughness: 0.22,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    interceptorGroup.add(bodyMesh);

    // Canopy / Cockpit Sensor Strip (Muted Teal Crystal)
    const canopyGeo = new THREE.BoxGeometry(0.24, 0.2, 1.6);
    canopyGeo.translate(0, 0.35, -0.1);
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x48B9AD,
      metalness: 0.2,
      roughness: 0.1,
      transmission: 0.6,
      transparent: true,
      opacity: 0.85,
    });
    const canopyMesh = new THREE.Mesh(canopyGeo, canopyMat);
    interceptorGroup.add(canopyMesh);

    // Lateral Swept Telemetry Wings (Left & Right)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(2.6, -1.1);
    wingShape.lineTo(2.0, -1.8);
    wingShape.lineTo(0, -0.7);
    wingShape.closePath();

    const wingExtrude = {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    };
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, wingExtrude);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x151B1F,
      metalness: 0.92,
      roughness: 0.28,
    });

    // Teal leading-edge emissive trim
    const trimMat = new THREE.MeshBasicMaterial({ color: 0x48B9AD });

    // Left Wing Assembly
    const leftWingGroup = new THREE.Group();
    const leftWingMesh = new THREE.Mesh(wingGeo, wingMat);
    leftWingMesh.rotation.x = Math.PI / 2;
    leftWingMesh.position.set(0.25, 0, 0.6);
    leftWingGroup.add(leftWingMesh);

    // Left Wing Edge Trail Line
    const leftEdgeGeo = new THREE.BoxGeometry(0.04, 0.04, 2.2);
    leftEdgeGeo.rotateY(0.42);
    const leftEdgeMesh = new THREE.Mesh(leftEdgeGeo, trimMat);
    leftEdgeMesh.position.set(1.4, 0, -0.4);
    leftWingGroup.add(leftEdgeMesh);

    interceptorGroup.add(leftWingGroup);

    // Right Wing Assembly
    const rightWingGroup = new THREE.Group();
    const rightWingMesh = new THREE.Mesh(wingGeo, wingMat);
    rightWingMesh.rotation.x = Math.PI / 2;
    rightWingMesh.scale.x = -1;
    rightWingMesh.position.set(-0.25, 0, 0.6);
    rightWingGroup.add(rightWingMesh);

    const rightEdgeGeo = new THREE.BoxGeometry(0.04, 0.04, 2.2);
    rightEdgeGeo.rotateY(-0.42);
    const rightEdgeMesh = new THREE.Mesh(rightEdgeGeo, trimMat);
    rightEdgeMesh.position.set(-1.4, 0, -0.4);
    rightWingGroup.add(rightEdgeMesh);

    interceptorGroup.add(rightWingGroup);

    // Dual Plasma Afterburners
    const thrusterGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.6, 16);
    thrusterGeo.rotateX(Math.PI / 2);
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x48B9AD });

    const leftThruster = new THREE.Mesh(thrusterGeo, thrusterMat);
    leftThruster.position.set(0.38, 0, -1.6);
    interceptorGroup.add(leftThruster);

    const rightThruster = new THREE.Mesh(thrusterGeo, thrusterMat);
    rightThruster.position.set(-0.38, 0, -1.6);
    interceptorGroup.add(rightThruster);

    scene.add(interceptorGroup);

    // 5. Streaming Velocity Data Packets (Particle Wind Stream)
    const particleCount = 360;
    const particleGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 32;
      pPositions[i * 3 + 1] = Math.random() * 9 - 2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 65;
      pSpeeds[i] = 0.5 + Math.random() * 0.9;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x48B9AD,
      size: 0.16,
      transparent: true,
      opacity: 0.8,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 6. Interactive Mouse Parallax & Dynamic Cam Inertia
    let mouseX = 0;
    let mouseY = 0;
    let targetRotY = 0;
    let targetRotX = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / width) * 2 - 1;
      mouseY = -(((e.clientY - rect.top) / height) * 2 - 1);
      targetRotY = mouseX * 0.45;
      targetRotX = -mouseY * 0.22;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 900;
      height = container.clientHeight || 420;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 7. Render Loop with Acceleration Physics
    let animId: number;
    let speed = 1.0;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const targetSpeed = isAccelerating || boostActive ? 3.2 : 1.0;
      speed += (targetSpeed - speed) * 0.08;

      // Update telemetry readout
      const currentPkts = Math.round(1420 * speed);
      setTelemetrySpeed(currentPkts);
      if (onTelemetryUpdate) onTelemetryUpdate(currentPkts);

      // Scroll Ground Grid
      gridHelper.position.z = (gridHelper.position.z + 0.38 * speed) % 2;
      fineGrid.position.z = (fineGrid.position.z + 0.38 * speed) % 1;

      // Animate Interceptor Vehicle Float, Tilt & Bank (F1 Feel)
      interceptorGroup.rotation.y += (targetRotY - interceptorGroup.rotation.y) * 0.08;
      interceptorGroup.rotation.x += (targetRotX - interceptorGroup.rotation.x) * 0.08;
      interceptorGroup.rotation.z = -interceptorGroup.rotation.y * 0.65; // Bank into turns
      interceptorGroup.position.y = Math.sin(Date.now() * 0.0025) * 0.12;

      // Dynamic Thruster Light Intensity
      thrusterGlow.intensity = 2.5 + speed * 1.5 + Math.sin(Date.now() * 0.02) * 0.4;

      // Animate Streaming Particles
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 2] += (pSpeeds[i] * 2.0 * speed);
        if (positions[i * 3 + 2] > 25) {
          positions[i * 3 + 2] = -40;
          positions[i * 3] = (Math.random() - 0.5) * 32;
          positions[i * 3 + 1] = Math.random() * 9 - 2;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Dynamic Camera Micro-Shake on high speed
      if (speed > 1.8) {
        camera.position.x = (Math.random() - 0.5) * 0.04;
        camera.position.y = 2.8 + (Math.random() - 0.5) * 0.04;
      } else {
        camera.position.x += (0 - camera.position.x) * 0.1;
        camera.position.y += (2.8 - camera.position.y) * 0.1;
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      bodyGeo.dispose();
      bodyMat.dispose();
      canopyGeo.dispose();
      canopyMat.dispose();
      wingGeo.dispose();
      wingMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isAccelerating, boostActive]);

  return (
    <div
      className={`relative w-full h-[380px] sm:h-[440px] rounded-2xl overflow-hidden bg-[#101316] border border-[#28353D] shadow-obsidianLg ${className}`}
    >
      {/* Top Telemetry Header Bar */}
      <div className="absolute top-4 left-5 right-5 z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs text-[#E7E5DE] pointer-events-none">
        {/* Left: Signal Vector Identity */}
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-ping flex-shrink-0" />
          <span className="font-semibold tracking-wider uppercase text-[#E7E5DE] text-[11px] sm:text-xs">
            OBSIDIAN TELEMETRY // VECTOR-01
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] bg-[#1B2428] text-[#48B9AD] border border-[#28353D] hidden sm:inline">
            ACTIVE STREAM
          </span>
        </div>

        {/* Right: Real-time Velocity & Boost Interaction */}
        <div className="flex items-center justify-between sm:justify-end gap-4 pointer-events-auto">
          <div className="text-left sm:text-right">
            <span className="text-[9px] text-[#9BA6A3] block tracking-wider uppercase">
              TELEMETRY THROUGHPUT
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#48B9AD]">
              {telemetrySpeed.toLocaleString()} <span className="text-[10px] text-[#9BA6A3]">PKTS/S</span>
            </span>
          </div>
          <button
            onClick={() => setBoostActive(!boostActive)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all cursor-pointer ${
              boostActive
                ? 'bg-[#48B9AD] text-[#101316] font-bold shadow-tealGlow'
                : 'bg-[#1B2428] text-[#E7E5DE] border border-[#28353D] hover:border-[#48B9AD] hover:text-[#48B9AD]'
            }`}
          >
            {boostActive ? 'ACCELERATION ACTIVE' : 'ENGAGE BOOST'}
          </button>
        </div>
      </div>

      {/* WebGL Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 cursor-crosshair" />

      {/* Bottom Telemetry Status Strip */}
      <div className="absolute bottom-4 left-5 right-5 z-10 flex items-center justify-between font-mono text-[11px] text-[#9BA6A3] border-t border-[#28353D]/80 pt-3 pointer-events-none">
        <div className="flex items-center gap-4 sm:gap-6">
          <span>LATENCY: <strong className="text-[#E7E5DE]">1.2ms</strong></span>
          <span>CONSENSUS: <strong className="text-[#48B9AD]">SYNCHRONIZED</strong></span>
          <span className="hidden sm:inline">SECTOR: <strong className="text-[#E7E5DE]">SUBNET 192.168.1.0/24</strong></span>
        </div>
        <span className="text-[10px] text-[#657370] uppercase tracking-wider hidden sm:inline">
          AUTONOMOUS MULTI-AGENT MESH
        </span>
      </div>
    </div>
  );
};

export default ObsidianTelemetryCore;
