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
  onHoverChange,
}: {
  node: LearningMapNode;
  isSelected: boolean;
  isConnected: boolean;
  reducedMotion: boolean;
  onSelect: (node: LearningMapNode) => void;
  onHoverChange: (id: string | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const radius = node.level === 1 ? 0.3 : node.level === 2 ? 0.21 : 0.13;
  const baseColor =
    node.level === 1 ? "#456454" : node.level === 2 ? "#B77B57" : "#A6B4A2";

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const targetScale = isSelected ? 1.28 : hovered ? 1.18 : isConnected ? 1.08 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    if (!reducedMotion) {
      const phase = node.position[0] * 0.5;
      meshRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.7 + phase) * 0.025;
    }
  });

  // Prevent overlapping labels: only show Level 1 labels by default, or hovered/selected/connected
  const showLabel = node.level === 1 || isSelected || hovered || isConnected;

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
          onHoverChange(node.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          onHoverChange(null);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[radius, 28, 28]} />
        <meshStandardMaterial
          color={isSelected ? "#F4F3EE" : baseColor}
          emissive={isSelected || hovered ? baseColor : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : hovered ? 0.25 : 0}
          roughness={0.32}
          metalness={0.15}
        />
      </mesh>

      {isSelected ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius + 0.07, radius + 0.11, 32]} />
          <meshBasicMaterial color="#F4F3EE" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      ) : null}

      {showLabel ? (
        <Html
          position={[0, radius + 0.18, 0]}
          center
          distanceFactor={9.5}
          style={{ pointerEvents: "none" }}
        >
          <div
            className={`whitespace-nowrap rounded-[4px] px-2 py-0.5 text-[10px] font-medium tracking-tight ${
              isSelected
                ? "bg-[#F4F3EE] text-[#202922] shadow-sm"
                : hovered
                ? "bg-[#263F34] text-[#F4F3EE] border border-[#A6B4A2]/50"
                : "bg-[#181E1A]/90 text-[#F4F3EE] border border-[#456454]/45"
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
  resetTick,
}: {
  selectedNode: LearningMapNode | null;
  reducedMotion: boolean;
  resetTick: number;
}) {
  const { camera } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (reducedMotion) return;
    if (resetTick > 0 && !selectedNode) {
      targetVec.set(0, 0.25, 10.6);
      camera.position.lerp(targetVec, 0.06);
      return;
    }
    if (!selectedNode) return;
    targetVec.set(
      selectedNode.position[0] * 0.42,
      selectedNode.position[1] * 0.35 + 0.15,
      9.8
    );
    camera.position.lerp(targetVec, 0.045);
  });

  return null;
}

export default function LearningMapCanvas({
  selectedId,
  onSelect,
  isVisible,
  reducedMotion,
  compact = false,
  resetTick = 0,
}: {
  selectedId: string | null;
  onSelect: (node: LearningMapNode) => void;
  isVisible: boolean;
  reducedMotion: boolean;
  compact?: boolean;
  resetTick?: number;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const nodes = useMemo(
    () => (compact ? LEARNING_MAP_NODES.filter((n) => n.level !== 3) : LEARNING_MAP_NODES),
    [compact]
  );

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const activeFocusId = hoveredId ?? selectedId;

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeFocusId) return set;
    for (const e of LEARNING_MAP_EDGES) {
      if (e.from === activeFocusId) set.add(e.to);
      if (e.to === activeFocusId) set.add(e.from);
    }
    return set;
  }, [activeFocusId]);

  const selectedNode = selectedId ? nodeById.get(selectedId) ?? null : null;

  return (
    <Canvas
      dpr={compact ? [1, 1.25] : [1, 1.75]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0.25, compact ? 10.8 : 10.4], fov: 44 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#181E1A"]} />
      <fog attach="fog" args={["#181E1A", 12, 22]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 8, 6]} intensity={1.15} color="#F4F3EE" />
      <pointLight position={[-6, -4, 4]} intensity={0.45} color="#B77B57" />

      {/* Subtle architectural tier planes */}
      <gridHelper args={[12, 12, "#263F34", "#212A24"]} position={[0, -2.15, 0]} />

      <CameraRig
        selectedNode={selectedNode}
        reducedMotion={reducedMotion}
        resetTick={resetTick}
      />

      {/* Hierarchical Connections */}
      {LEARNING_MAP_EDGES.map((edge) => {
        const a = nodeById.get(edge.from);
        const b = nodeById.get(edge.to);
        if (!a || !b) return null;
        const active = activeFocusId === a.id || activeFocusId === b.id;
        return (
          <Line
            key={`${edge.from}-${edge.to}`}
            points={[a.position, b.position]}
            color={active ? "#B77B57" : "#456454"}
            lineWidth={active ? 2.1 : 1}
            transparent
            opacity={active ? 0.95 : 0.34}
          />
        );
      })}

      {/* Hierarchical Nodes */}
      {nodes.map((node) => (
        <NetworkNode
          key={node.id}
          node={node}
          isSelected={node.id === selectedId}
          isConnected={connectedIds.has(node.id)}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
          onHoverChange={setHoveredId}
        />
      ))}

      <OrbitControls
        enablePan={false}
        enableZoom={!compact}
        minDistance={6}
        maxDistance={15}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.8}
        autoRotate={!reducedMotion && !selectedId && isVisible}
        autoRotateSpeed={0.35}
      />
    </Canvas>
  );
}
