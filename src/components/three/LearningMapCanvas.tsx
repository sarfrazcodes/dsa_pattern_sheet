"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  LEARNING_MAP_EDGES,
  LEARNING_MAP_NODES,
  type LearningMapNode,
} from "./learningMapData";

function NetworkNode({
  node,
  isSelected,
  isConnected,
  reducedMotion,
  onSelect,
}: {
  node: LearningMapNode;
  isSelected: boolean;
  isConnected: boolean;
  reducedMotion: boolean;
  onSelect: (node: LearningMapNode) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const radius = node.kind === "topic" ? 0.28 : node.kind === "pattern" ? 0.19 : 0.12;
  const baseColor =
    node.kind === "topic"
      ? "#54718B"
      : node.kind === "pattern"
      ? "#B8795B"
      : "#A5B2A0";

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const targetScale = isSelected ? 1.32 : hovered ? 1.2 : isConnected ? 1.08 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    if (!reducedMotion) {
      const phase = node.position[0] + node.position[1];
      meshRef.current.position.y =
        node.position[1] + Math.sin(clock.getElapsedTime() * 0.8 + phase) * 0.035;
    }
  });

  const showLabel = node.kind === "topic" || isSelected || hovered || isConnected;

  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[radius, 24, 24]} />
        <meshStandardMaterial
          color={isSelected ? "#F2EFE7" : baseColor}
          emissive={isSelected || hovered ? baseColor : "#000000"}
          emissiveIntensity={isSelected ? 0.45 : hovered ? 0.28 : 0}
          roughness={0.35}
          metalness={0.18}
        />
      </mesh>

      {isSelected ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius + 0.08, radius + 0.12, 32]} />
          <meshBasicMaterial color="#F2EFE7" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      ) : null}

      {showLabel ? (
        <Html
          position={[0, radius + 0.16, 0]}
          center
          distanceFactor={8}
          style={{ pointerEvents: "none" }}
        >
          <div
            className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-medium tracking-tight transition-opacity ${
              isSelected
                ? "bg-[#F2EFE7] text-[#141B27] shadow-sm"
                : "bg-[#141B27]/85 text-[#F2EFE7] border border-[#54718B]/40"
            }`}
          >
            {node.label}
          </div>
        </Html>
      ) : null}
    </group>
  );
}

function CameraRig({
  selectedNode,
  reducedMotion,
}: {
  selectedNode: LearningMapNode | null;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (reducedMotion || !selectedNode) return;
    targetVec.set(
      selectedNode.position[0] * 0.45,
      selectedNode.position[1] * 0.45 + 0.4,
      7.4
    );
    camera.position.lerp(targetVec, 0.04);
  });

  return null;
}

export default function LearningMapCanvas({
  selectedId,
  onSelect,
  isVisible,
  reducedMotion,
  compact = false,
}: {
  selectedId: string | null;
  onSelect: (node: LearningMapNode) => void;
  isVisible: boolean;
  reducedMotion: boolean;
  compact?: boolean;
}) {
  const nodes = useMemo(
    () => (compact ? LEARNING_MAP_NODES.filter((n) => n.kind !== "question") : LEARNING_MAP_NODES),
    [compact]
  );

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedId) return set;
    for (const e of LEARNING_MAP_EDGES) {
      if (e.from === selectedId) set.add(e.to);
      if (e.to === selectedId) set.add(e.from);
    }
    return set;
  }, [selectedId]);

  const selectedNode = selectedId ? nodeById.get(selectedId) ?? null : null;

  return (
    <Canvas
      dpr={compact ? [1, 1.25] : [1, 1.75]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0.2, compact ? 9.4 : 8.8], fov: 46 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => {}}
    >
      <color attach="background" args={["#141B27"]} />
      <fog attach="fog" args={["#141B27", 9, 17]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 6, 5]} intensity={1.1} color="#F2EFE7" />
      <pointLight position={[-5, -4, 3]} intensity={0.5} color="#B8795B" />

      <CameraRig selectedNode={selectedNode} reducedMotion={reducedMotion} />

      {/* Connections */}
      {LEARNING_MAP_EDGES.map((edge) => {
        const a = nodeById.get(edge.from);
        const b = nodeById.get(edge.to);
        if (!a || !b) return null;
        const active = selectedId === a.id || selectedId === b.id;
        return (
          <Line
            key={`${edge.from}-${edge.to}`}
            points={[a.position, b.position]}
            color={active ? "#B8795B" : "#54718B"}
            lineWidth={active ? 1.8 : 0.9}
            transparent
            opacity={active ? 0.95 : 0.32}
          />
        );
      })}

      {/* Nodes */}
      {nodes.map((node) => (
        <NetworkNode
          key={node.id}
          node={node}
          isSelected={node.id === selectedId}
          isConnected={connectedIds.has(node.id)}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
        />
      ))}

      <OrbitControls
        enablePan={false}
        enableZoom={!compact}
        minDistance={4.5}
        maxDistance={12}
        autoRotate={!reducedMotion && !selectedId && isVisible}
        autoRotateSpeed={0.45}
      />
    </Canvas>
  );
}
