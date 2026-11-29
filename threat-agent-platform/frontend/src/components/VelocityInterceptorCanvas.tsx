import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface VelocityInterceptorCanvasProps {
  isAccelerating?: boolean;
  onTelemetryUpdate?: (speed: number) => void;
}

export const VelocityInterceptorCanvas: React.FC<VelocityInterceptorCanvasProps> = ({
  isAccelerating = false,
  onTelemetryUpdate,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [telemetrySpeed, setTelemetrySpeed] = useState<number>(1240);
  const [boostActive, setBoostActive] = useState<boolean>(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 340;

    // 1. Scene, Camera, WebGLRenderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101b2b, 0.035);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 3.5, 9.5);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x315ce8, 2.5);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x16a5b5, 3, 20);
    pointLight.position.set(0, 2, 2);
    scene.add(pointLight);

    // 3. Coordinate Ground Plane Grid
    const gridHelper = new THREE.GridHelper(60, 40, 0x315ce8, 0x26364a);
    gridHelper.position.y = -1.2;
    scene.add(gridHelper);

    // 4. Central Aerodynamic Interceptor Drone Model
    const interceptorGroup = new THREE.Group();

    // Central Fuselage Dart
    const bodyGeo = new THREE.ConeGeometry(0.8, 3.2, 5);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x152238,
      metalness: 0.85,
      roughness: 0.2,
      wireframe: false,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    interceptorGroup.add(bodyMesh);

    // Lateral Swept Velocity Fins (Left & Right)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(2.4, -1.2);
    wingShape.lineTo(1.8, -1.8);
    wingShape.lineTo(0, -0.6);
    wingShape.closePath();

    const wingExtrude = { depth: 0.06, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.02, bevelThickness: 0.02 };
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, wingExtrude);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x315ce8,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0x315ce8,
      emissiveIntensity: 0.2,
    });

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.rotation.x = Math.PI / 2;
    leftWing.position.set(0.3, 0, 0.6);
    interceptorGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.rotation.x = Math.PI / 2;
    rightWing.scale.x = -1;
    rightWing.position.set(-0.3, 0, 0.6);
    interceptorGroup.add(rightWing);

    // Twin Plasma Thruster Afterburners
    const thrusterGeo = new THREE.CylinderGeometry(0.12, 0.18, 0.6, 12);
    thrusterGeo.rotateX(Math.PI / 2);
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x16a5b5 });

    const leftThruster = new THREE.Mesh(thrusterGeo, thrusterMat);
    leftThruster.position.set(0.35, 0, -1.4);
    interceptorGroup.add(leftThruster);

    const rightThruster = new THREE.Mesh(thrusterGeo, thrusterMat);
    rightThruster.position.set(-0.35, 0, -1.4);
    interceptorGroup.add(rightThruster);

    scene.add(interceptorGroup);

    // 5. Streaming Speed Vectors (Particle Wind Tunnel)
    const particleCount = 280;
    const particleGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 28;
      pPositions[i * 3 + 1] = Math.random() * 8 - 2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      pSpeeds[i] = 0.4 + Math.random() * 0.8;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x16a5b5,
      size: 0.14,
      transparent: true,
      opacity: 0.75,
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
      targetRotX = -mouseY * 0.25;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // 7. Render Loop with Acceleration Physics
    let animId: number;
    let speed = 1.0;
    let clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const targetSpeed = isAccelerating || boostActive ? 2.8 : 1.0;
      speed += (targetSpeed - speed) * 0.08;

      // Update telemetry readout
      const currentPkts = Math.round(1240 * speed);
      setTelemetrySpeed(currentPkts);
      if (onTelemetryUpdate) onTelemetryUpdate(currentPkts);

      // Scroll Ground Grid
      gridHelper.position.z = (gridHelper.position.z + 0.35 * speed) % 2;

      // Animate Interceptor Vehicle Float & Tilt
      interceptorGroup.rotation.y += (targetRotY - interceptorGroup.rotation.y) * 0.08;
      interceptorGroup.rotation.x += (targetRotX - interceptorGroup.rotation.x) * 0.08;
      interceptorGroup.rotation.z = -interceptorGroup.rotation.y * 0.6; // Bank into turns
      interceptorGroup.position.y = Math.sin(Date.now() * 0.003) * 0.15;

      // Animate Streaming Particles
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 2] += (pSpeeds[i] * 1.8 * speed);
        if (positions[i * 3 + 2] > 25) {
          positions[i * 3 + 2] = -35;
          positions[i * 3] = (Math.random() - 0.5) * 28;
          positions[i * 3 + 1] = Math.random() * 8 - 2;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Dynamic Camera Micro-Shake on high speed
      if (speed > 1.5) {
        camera.position.x = (Math.random() - 0.5) * 0.04;
        camera.position.y = 3.5 + (Math.random() - 0.5) * 0.04;
      } else {
        camera.position.x += (0 - camera.position.x) * 0.1;
        camera.position.y += (3.5 - camera.position.y) * 0.1;
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      renderer.dispose();
      bodyGeo.dispose();
      bodyMat.dispose();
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
    <div className="relative w-full h-[340px] rounded-2xl overflow-hidden bg-[#101B2B] border border-[#26364A] shadow-velocityDark">
      {/* Top Telemetry Header Bar (Responsive & Non-colliding) */}
      <div className="absolute top-3 left-4 right-4 z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 font-mono text-xs text-white pointer-events-none">
        {/* Left: Vector Identifier */}
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#16A5B5] animate-ping flex-shrink-0" />
          <span className="font-bold tracking-wider uppercase text-slate-200 text-[11px] sm:text-xs">
            SIGNAL INTERCEPTOR // VECTOR-01
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] bg-[#162338] text-[#16A5B5] border border-[#26364A] hidden sm:inline">
            LIVE TELEMETRY
          </span>
        </div>

        {/* Right: Velocity Gauge & Boost Button */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pointer-events-auto">
          <div className="text-left sm:text-right">
            <span className="text-[9px] sm:text-[10px] text-slate-400 block tracking-wider uppercase">
              THROUGHPUT VELOCITY
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#16A5B5]">
              {telemetrySpeed.toLocaleString()} <span className="text-[9px] sm:text-[10px] text-slate-400">PKTS/S</span>
            </span>
          </div>
          <button
            onClick={() => setBoostActive(!boostActive)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-sans font-semibold transition-all cursor-pointer ${
              boostActive
                ? 'bg-[#315CE8] text-white shadow-[0_0_14px_#315CE8]'
                : 'bg-[#162338] text-slate-300 border border-[#26364A] hover:text-white hover:border-[#315CE8]'
            }`}
          >
            {boostActive ? 'ACCELERATION ENGAGED' : 'ENGAGE BOOST'}
          </button>
        </div>
      </div>

      {/* Three.js Mount Container */}
      <div ref={mountRef} className="absolute inset-0 cursor-crosshair" />

      {/* Bottom Telemetry Metrics Strip */}
      <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between font-mono text-[11px] text-slate-400 border-t border-[#26364A]/80 pt-2.5 pointer-events-none">
        <div className="flex items-center gap-4">
          <span>LATENCY: <strong className="text-white">1.4ms</strong></span>
          <span>AUTONOMOUS SWARM: <strong className="text-[#16A5B5]">SYNCHRONIZED</strong></span>
          <span className="hidden sm:inline">SECTOR: <strong className="text-white">SUBNET 192.168.1.0/24</strong></span>
        </div>
        <span className="text-[10px] text-slate-500 uppercase hidden sm:inline">
          VELOCITY INTELLIGENCE CORE
        </span>
      </div>
    </div>
  );
};

export default VelocityInterceptorCanvas;
