import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe, Shield, Zap, Crosshair } from 'lucide-react';

interface ThreatPin {
  lat: number;
  lng: number;
  label: string;
  ip: string;
  type: 'c2' | 'target' | 'tor';
  color: number;
}

export const CyberThreatGlobe: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.002);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 700;
    let height = container.clientHeight || 560;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101316, 0.04);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 210;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Base Sphere & Tactical Wireframe
    const globeRadius = 75;
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Deep Obsidian Graphite Core (#101316)
    const coreGeo = new THREE.SphereGeometry(globeRadius - 0.5, 36, 36);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x101316,
      transparent: true,
      opacity: 0.98,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    // Tactical Wireframe grid (#28353D)
    const wireGeo = new THREE.SphereGeometry(globeRadius, 24, 24);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x28353D,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    globeGroup.add(wireMesh);

    // Atmosphere Halo (#48B9AD)
    const haloGeo = new THREE.SphereGeometry(globeRadius + 2.5, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x48B9AD,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    globeGroup.add(haloMesh);

    // 3. Point Cloud Vertices (Terrain Constellation)
    const particleCount = 1500;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;

      positions[i * 3] = globeRadius * Math.cos(theta) * Math.sin(phi);
      positions[i * 3 + 1] = globeRadius * Math.sin(theta) * Math.sin(phi);
      positions[i * 3 + 2] = globeRadius * Math.cos(phi);
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x77968A,
      size: 1.2,
      transparent: true,
      opacity: 0.7,
    });
    const pointCloud = new THREE.Points(particleGeo, particleMat);
    globeGroup.add(pointCloud);

    // Lat/Lng Helper
    const latLngToVector3 = (lat: number, lng: number, radius: number): THREE.Vector3 => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);
      const x = -(radius * Math.sin(phi) * Math.cos(theta));
      const z = radius * Math.sin(phi) * Math.sin(theta);
      const y = radius * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    };

    // Threat Nodes Pins
    const pins: ThreatPin[] = [
      { lat: 55.7558, lng: 37.6173, label: 'C2 Staging Host', ip: '198.51.100.44', type: 'c2', color: 0xD75C60 },
      { lat: 52.3676, lng: 4.9041, label: 'Tor Exit Relay', ip: '185.220.101.5', type: 'tor', color: 0xD59A54 },
      { lat: 38.8951, lng: -77.0364, label: 'Internal Gateway', ip: '192.168.1.105', type: 'target', color: 0x48B9AD },
    ];

    pins.forEach((pin) => {
      const pos = latLngToVector3(pin.lat, pin.lng, globeRadius);

      // Beacon Dot
      const pinGeo = new THREE.SphereGeometry(1.6, 12, 12);
      const pinMat = new THREE.MeshBasicMaterial({ color: pin.color });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos);
      globeGroup.add(pinMesh);

      // Pulsing Impact Ring
      const ringGeo = new THREE.RingGeometry(1.8, 3.2, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: pin.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos.clone().multiplyScalar(1.01));
      ringMesh.lookAt(new THREE.Vector3(0, 0, 0));
      globeGroup.add(ringMesh);
    });

    // 4. Ballistic Cyber Attack Arcs
    const createArc = (startVec: THREE.Vector3, endVec: THREE.Vector3, colorHex: number) => {
      const mid = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
      const distance = startVec.distanceTo(endVec);
      const altitude = distance * 0.45;
      mid.setLength(globeRadius + altitude);

      const curve = new THREE.QuadraticBezierCurve3(startVec, mid, endVec);
      const points = curve.getPoints(50);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
      const arcMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        linewidth: 2,
      });
      const arcLine = new THREE.Line(arcGeo, arcMat);
      globeGroup.add(arcLine);
    };

    const c2Pos = latLngToVector3(55.7558, 37.6173, globeRadius);
    const torPos = latLngToVector3(52.3676, 4.9041, globeRadius);
    const targetPos = latLngToVector3(38.8951, -77.0364, globeRadius);

    createArc(c2Pos, targetPos, 0xD75C60); // Critical Red: C2 -> Target
    createArc(torPos, targetPos, 0xD59A54); // Warning Amber: Tor -> Target

    // 5. Mouse Drag Orbit Controls
    let prevMouseX = 0;
    let prevMouseY = 0;

    const handleMouseDown = (e: MouseEvent) => {
      setIsDragging(true);
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;

      globeGroup.rotation.y += deltaX * 0.005;
      globeGroup.rotation.x += deltaY * 0.005;

      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handleMouseUp = () => setIsDragging(false);

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 700;
      height = container.clientHeight || 560;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 6. Animation Loop
    let animId: number;
    const animate = () => {
      if (!isDragging) {
        globeGroup.rotation.y += rotationSpeed;
      }
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isDragging, rotationSpeed]);

  return (
    <div className="relative w-full h-[560px] bg-[#101316] overflow-hidden flex flex-col justify-between p-6">
      {/* Top HUD Telemetry */}
      <div className="flex items-center justify-between z-10 font-sans text-xs border-b border-[#28353D] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#D75C60] animate-ping" />
          <span className="font-semibold text-[#E7E5DE] tracking-tight font-display">
            3D Global Threat Radar
          </span>
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#151B1F] text-[#9BA6A3] border border-[#28353D]">
            2 Active Ballistic Vectors
          </span>
        </div>
        <div className="font-mono text-[11px] text-[#77968A] hidden sm:flex items-center gap-4">
          <span>Target Subnet: 192.168.1.0/24</span>
          <span className="text-[#D75C60] font-semibold">Adversary C2 → Gateway</span>
        </div>
      </div>

      {/* Three.js Globe Mount */}
      <div
        ref={mountRef}
        className="absolute inset-0 flex items-center justify-center cursor-grab active:cursor-grabbing"
      />

      {/* Bottom HUD Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 z-10 font-sans text-xs border-t border-[#28353D] pt-3">
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#D75C60]" />
            <span className="text-[#E7E5DE]">198.51.100.44 (C2 Staging)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#D59A54]" />
            <span className="text-[#E7E5DE]">185.220.101.5 (Tor Relay)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#48B9AD]" />
            <span className="text-[#E7E5DE]">192.168.1.105 (Target Edge)</span>
          </div>
        </div>

        <span className="text-[11px] text-[#657370]">
          Drag to rotate azimuth · Real-time orbital projection
        </span>
      </div>
    </div>
  );
};

export default CyberThreatGlobe;
