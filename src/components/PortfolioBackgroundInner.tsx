"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function GlowCore({ isDark, mouseRef }: { isDark: boolean; mouseRef: React.RefObject<{ x: number; y: number }> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.15;
      meshRef.current.rotation.y += delta * 0.2;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x -= delta * 0.3;
      innerRef.current.rotation.y -= delta * 0.4;
    }
    if (wireRef.current) {
      const s = 1 + Math.sin(Date.now() * 0.001) * 0.1;
      wireRef.current.scale.set(s, s, s);
      wireRef.current.rotation.x += delta * 0.1;
      wireRef.current.rotation.z += delta * 0.15;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} position={[0, 0, -3]}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshPhysicalMaterial
          color={isDark ? "#6366f1" : "#818cf8"}
          metalness={0.9}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          emissive={isDark ? "#6366f1" : "#6366f1"}
          emissiveIntensity={isDark ? 0.5 : 0.3}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh ref={innerRef} position={[0, 0, -3]}>
        <octahedronGeometry args={[0.8, 0]} />
        <meshBasicMaterial color={isDark ? "#a78bfa" : "#4f46e5"} transparent opacity={0.8} />
      </mesh>
      <mesh ref={wireRef} position={[0, 0, -3]}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial color={isDark ? "#4f46e5" : "#6366f1"} wireframe transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function TorusRing({ isDark, mouseRef, radius, tubeRadius, color, speed }: {
  isDark: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
  radius: number;
  tubeRadius: number;
  color: string;
  speed: { x: number; y: number; z: number };
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const baseRot = useRef({ x: Math.random() * Math.PI, y: Math.random() * Math.PI, z: Math.random() * Math.PI });

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x = baseRot.current.x + Date.now() * speed.x * 0.0005;
    meshRef.current.rotation.y = baseRot.current.y + Date.now() * speed.y * 0.0005;

    if (mouseRef.current) {
      const { x, y } = mouseRef.current;
      meshRef.current.position.x = x * 2;
      meshRef.current.position.y = y * 1.5;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -3]}>
      <torusGeometry args={[radius, tubeRadius, 16, 100]} />
      <meshPhysicalMaterial
        color={color}
        metalness={0.7}
        roughness={0.2}
        emissive={isDark ? color : "#000000"}
        emissiveIntensity={isDark ? 0.6 : 0}
        clearcoat={0.5}
      />
    </mesh>
  );
}

function FloatingVoxel({ position, size, color, delay, isDark }: {
  position: [number, number, number];
  size: number;
  color: string;
  delay: number;
  isDark: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const base = useRef(position);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += delta * 0.2;
    meshRef.current.rotation.y += delta * 0.15;
    const t = Date.now() * 0.001 + delay;
    meshRef.current.position.y = base.current[1] + Math.sin(t) * 0.5;
    meshRef.current.position.x = base.current[0] + Math.cos(t * 0.7) * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[size, size, size]} />
      <meshPhysicalMaterial
        color={color}
        metalness={0.5}
        roughness={0.3}
        emissive={isDark ? color : "#000000"}
        emissiveIntensity={isDark ? 0.7 : 0.2}
        clearcoat={0.8}
      />
    </mesh>
  );
}

function ParticleField({ isDark }: { isDark: boolean }) {
  const count = 300;
  const meshRef = useRef<THREE.Points>(null);
  const geoRef = useRef<THREE.BufferGeometry>(null);
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    return pos;
  }, []);

  useEffect(() => {
    if (geoRef.current) {
      geoRef.current.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    }
  }, [positions]);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += 0.0005;
    meshRef.current.rotation.x += 0.0003;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry ref={geoRef} />
      <pointsMaterial
        size={0.15}
        color={isDark ? "#c4b5fd" : "#7c3aed"}
        transparent
        opacity={isDark ? 0.9 : 0.5}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function GridFloor({ isDark }: { isDark: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += 0.0008;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2.2, 0, 0]} position={[0, -6, -5]}>
      <planeGeometry args={[80, 80, 40, 40]} />
      <meshBasicMaterial
        color={isDark ? "#312e81" : "#a5b4fc"}
        wireframe
        transparent
        opacity={isDark ? 0.25 : 0.15}
      />
    </mesh>
  );
}

export default function PortfolioBackgroundInner({
  isDark,
  mouseRef,
}: {
  isDark: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const { x, y } = mouseRef.current;
    groupRef.current.rotation.y = x * 0.4;
    groupRef.current.rotation.x = y * 0.25;
  });

  const voxels = useMemo(() => {
    const colors = ["#6366f1", "#a855f7", "#3b82f6", "#8b5cf6", "#7c3aed", "#4f46e5"];
    const arr = [];
    for (let i = 0; i < 20; i++) {
      arr.push({
        position: [
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20 - 5,
        ] as [number, number, number],
        size: Math.random() * 1.2 + 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  return (
    <>
      <group ref={groupRef}>
        <GlowCore isDark={isDark} mouseRef={mouseRef} />

        <TorusRing isDark={isDark} mouseRef={mouseRef} radius={3.5} tubeRadius={0.04} color="#a855f7" speed={{ x: 0.3, y: 0.5, z: 0.1 }} />
        <TorusRing isDark={isDark} mouseRef={mouseRef} radius={4} tubeRadius={0.03} color="#6366f1" speed={{ x: -0.2, y: -0.4, z: 0.15 }} />
        <TorusRing isDark={isDark} mouseRef={mouseRef} radius={4.5} tubeRadius={0.02} color="#8b5cf6" speed={{ x: 0.15, y: -0.3, z: -0.1 }} />

        {voxels.map((v, i) => (
          <FloatingVoxel key={i} {...v} isDark={isDark} />
        ))}
      </group>

      <ParticleField isDark={isDark} />
      <GridFloor isDark={isDark} />
    </>
  );
}
