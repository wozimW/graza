"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import dynamic from "next/dynamic";

const PortfolioBackgroundInner = dynamic(
  () => import("./PortfolioBackgroundInner"),
  { ssr: false }
);

export default function PortfolioBackground({
  theme,
  mouseRef,
}: {
  theme: string;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}) {
  const isDark = theme === "dark";

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      camera={{ position: [0, 0, 18], fov: 60, near: 0.1, far: 200 }}
      className="fixed inset-0"
    >
      <Suspense fallback={null}>
        <ambientLight intensity={isDark ? 0.2 : 0.4} />
        <pointLight position={[0, 0, 10]} intensity={isDark ? 200 : 120} color="#a855f7" />
        <pointLight position={[10, 10, 10]} intensity={isDark ? 120 : 80} color="#6366f1" />
        <pointLight position={[-10, -10, -10]} intensity={isDark ? 60 : 40} color="#3b82f6" />
        <color attach="background" args={isDark ? ["#030308"] : ["#f8f8ff"]} />
        <fog attach="fog" args={isDark ? ["#030308", 8, 50] : ["#f8f8ff", 15, 60]} />
        <PortfolioBackgroundInner
          isDark={isDark}
          mouseRef={mouseRef}
        />
        <Preload all />
      </Suspense>
    </Canvas>
  );
}
