"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { ResolvedTheme } from "@/context/ThemeContext";
import {
  LEARNING_MAP_EDGES,
  LEARNING_MAP_NODES,
  type LearningMapEdge,
  type LearningMapNode,
} from "./learningMapData";

function NodeLabelSprite({
  label,
  position,
  isSelected,
  hovered,
  isDark,
}: {
  label: string;
  position: [number, number, number];
  isSelected: boolean;
  hovered: boolean;
  isDark: boolean;
}) {
  const { texture, aspect } = useMemo(() => {
    if (typeof document === "undefined") {
      return { texture: null as THREE.CanvasTexture | null, aspect: 3 };
    }
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { texture: null as THREE.CanvasTexture | null, aspect: 3 };
    }

    const dpr = 2;
    const font = '600 26px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.font = font;
    const textWidth = ctx.measureText(label).width;
    const padX = 20;
    const width = Math.ceil(textWidth + padX * 2);
    const height = 46;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const bg = isSelected
      ? isDark
        ? "#EAF0E9"
        : "#24352C"
      : hovered
      ? isDark
        ? "#27352E"
        : "#FFFFFF"
      : isDark
      ? "rgba(26, 37, 32, 0.92)"
      : "rgba(255, 255, 255, 0.94)";

    const fg = isSelected
      ? isDark
        ? "#121B18"
        : "#F4F5F0"
      : isDark
      ? "#EAF0E9"
      : "#24352C";

    const border = isSelected
      ? "transparent"
      : hovered
      ? isDark
        ? "rgba(126, 168, 139, 0.7)"
        : "#315C4A"
      : isDark
      ? "#35453B"
      : "#D9E0D7";

    const r = 8;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(width - r, 0);
    ctx.quadraticCurveTo(width, 0, width, r);
    ctx.lineTo(width, height - r);
    ctx.quadraticCurveTo(width, height, width - r, height);
    ctx.lineTo(r, height);
    ctx.quadraticCurveTo(0, height, 0, height - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();

    ctx.fillStyle = bg;
    ctx.fill();
    if (border !== "transparent") {
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.font = font;
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, width / 2, height / 2 + 1);

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return { texture: tex, aspect: width / height };
  }, [label, isSelected, hovered, isDark]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;

  const spriteHeight = isSelected || hovered ? 0.46 : 0.36;
  return (
    <sprite position={position} scale={[spriteHeight * aspect, spriteHeight, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function SceneThemeSync({ bg }: { bg: string }) {
  const { scene } = useThree();
  useEffect(() => {
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, 18, 36);
  }, [scene, bg]);
  return null;
}

function NetworkNode({
  node,
  isSelected,
  isConnected,
  isDimmed,
  showLabel,
  reducedMotion,
  theme,
  onSelect,
  onHoverChange,
}: {
  node: LearningMapNode;
  isSelected: boolean;
  isConnected: boolean;
  isDimmed: boolean;
  showLabel: boolean;
  reducedMotion: boolean;
  theme: ResolvedTheme;
  onSelect: (node: LearningMapNode) => void;
  onHoverChange: (id: string | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const isDark = theme === "dark";
  const radius = node.level === 1 ? 0.31 : node.level === 2 ? 0.22 : 0.135;

  const baseColor =
    node.level === 1
      ? isDark
        ? "#7EA88B"
        : "#315C4A"
      : node.level === 2
      ? isDark
        ? "#D19A72"
        : "#B9815C"
      : isDark
      ? "#9EB3A3"
      : "#6E8978";

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const targetScale = isSelected ? 1.3 : hovered ? 1.2 : isConnected ? 1.09 : isDimmed ? 0.9 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    if (!reducedMotion) {
      const phase = node.position[0] * 0.5;
      meshRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.7 + phase) * 0.025;
    }
  });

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
          color={isSelected ? (isDark ? "#EAF0E9" : "#24352C") : baseColor}
          emissive={isSelected || hovered ? baseColor : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : hovered ? 0.22 : 0}
          roughness={0.3}
          metalness={0.18}
          transparent
          opacity={isDimmed && !hovered ? 0.48 : 1}
        />
      </mesh>

      {isSelected ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius + 0.07, radius + 0.11, 32]} />
          <meshBasicMaterial
            color={isDark ? "#EAF0E9" : "#315C4A"}
            side={THREE.DoubleSide}
            transparent
            opacity={0.85}
          />
        </mesh>
      ) : null}

      {showLabel ? (
        <NodeLabelSprite
          label={node.label}
          position={[0, radius + 0.24, 0]}
          isSelected={isSelected}
          hovered={hovered}
          isDark={isDark}
        />
      ) : null}
    </group>
  );
}

function LabelCollisionManager({
  nodes,
  selectedId,
  hoveredId,
  onVisibleLabelsChange,
}: {
  nodes: LearningMapNode[];
  selectedId: string | null;
  hoveredId: string | null;
  onVisibleLabelsChange: (ids: Set<string>) => void;
}) {
  const { camera, size } = useThree();
  const lastSignatureRef = useRef("");
  const tickRef = useRef(0);
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    tickRef.current = (tickRef.current + 1) % 6;
    if (tickRef.current !== 0 && lastSignatureRef.current !== "") return;

    const candidates = nodes
      .filter((n) => n.level === 1 || n.id === selectedId || n.id === hoveredId)
      .map((n) => {
        vec.set(n.position[0], n.position[1] + (n.level === 1 ? 0.55 : 0.46), n.position[2]);
        const dist = camera.position.distanceTo(vec);
        vec.project(camera);
        const sx = (vec.x * 0.5 + 0.5) * size.width;
        const sy = (-vec.y * 0.5 + 0.5) * size.height;
        const width = Math.max(76, n.label.length * 7.4 + 24);
        const height = 28;
        const priority =
          n.id === hoveredId ? 1000 : n.id === selectedId ? 900 : 100 - dist;
        return { id: n.id, sx, sy, width, height, priority, inFront: vec.z < 1 };
      })
      .filter((c) => c.inFront)
      .sort((a, b) => b.priority - a.priority);

    const accepted: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const nextIds = new Set<string>();

    for (const c of candidates) {
      const box = {
        x1: c.sx - c.width / 2,
        y1: c.sy - c.height / 2,
        x2: c.sx + c.width / 2,
        y2: c.sy + c.height / 2,
      };
      const overlaps = accepted.some(
        (a) => !(box.x2 < a.x1 || box.x1 > a.x2 || box.y2 < a.y1 || box.y1 > a.y2)
      );
      if (!overlaps || c.id === hoveredId || c.id === selectedId) {
        accepted.push(box);
        nextIds.add(c.id);
      }
    }

    const sig = Array.from(nextIds).sort().join("|");
    if (sig !== lastSignatureRef.current) {
      lastSignatureRef.current = sig;
      onVisibleLabelsChange(nextIds);
    }
  });

  return null;
}

function CameraRig({
  isFullscreen,
  reducedMotion,
  resetTick,
}: {
  isFullscreen: boolean;
  reducedMotion: boolean;
  resetTick: number;
}) {
  const { camera } = useThree();
  const animatingRef = useRef(false);
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const zDist = isFullscreen ? 14.5 : 12.6;
    const yPos = isFullscreen ? 0.55 : 0.35;
    targetVec.set(0, yPos, zDist);
    if (reducedMotion) {
      camera.position.copy(targetVec);
      animatingRef.current = false;
    } else {
      animatingRef.current = true;
    }
  }, [isFullscreen, resetTick, reducedMotion, camera, targetVec]);

  useFrame(() => {
    if (!animatingRef.current || reducedMotion) return;
    camera.position.lerp(targetVec, 0.12);
    if (camera.position.distanceTo(targetVec) < 0.05) {
      camera.position.copy(targetVec);
      animatingRef.current = false;
    }
  });

  return null;
}

export default function LearningMapCanvas({
  nodes: propNodes,
  edges: propEdges,
  selectedId,
  onSelect,
  onHoverNode,
  isVisible,
  reducedMotion,
  theme = "dark",
  compact = false,
  isFullscreen = false,
  resetTick = 0,
  onContextLost,
}: {
  nodes?: LearningMapNode[];
  edges?: LearningMapEdge[];
  selectedId: string | null;
  onSelect: (node: LearningMapNode) => void;
  onHoverNode?: (node: LearningMapNode | null) => void;
  isVisible: boolean;
  reducedMotion: boolean;
  theme?: ResolvedTheme;
  compact?: boolean;
  isFullscreen?: boolean;
  resetTick?: number;
  onContextLost?: () => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [visibleLabelIds, setVisibleLabelIds] = useState<Set<string>>(() => new Set());
  const isDark = theme === "dark";

  const sourceNodes = propNodes ?? LEARNING_MAP_NODES;
  const sourceEdges = propEdges ?? LEARNING_MAP_EDGES;

  const nodes = useMemo(
    () => (compact ? sourceNodes.filter((n) => n.level !== 3) : sourceNodes),
    [compact, sourceNodes]
  );

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const activeFocusId = hoveredId ?? selectedId;

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeFocusId) return set;
    for (const e of sourceEdges) {
      if (e.from === activeFocusId) set.add(e.to);
      if (e.to === activeFocusId) set.add(e.from);
    }
    return set;
  }, [activeFocusId, sourceEdges]);

  const bg = isDark ? "#141C18" : "#ECEFE8";

  return (
    <Canvas
      dpr={compact ? [1, 1.25] : [1, 1.75]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, isFullscreen ? 0.55 : 0.35, isFullscreen ? 14.5 : 12.6], fov: 44 }}
      gl={{ antialias: true, powerPreference: "default" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onContextLost?.();
        });
      }}
    >
      <SceneThemeSync bg={bg} />
      <ambientLight intensity={isDark ? 0.78 : 0.95} />
      <directionalLight position={[6, 8, 6]} intensity={isDark ? 1.15 : 0.9} color="#FFFFFF" />
      <pointLight
        position={[-6, -4, 4]}
        intensity={0.45}
        color={isDark ? "#D19A72" : "#B9815C"}
      />

      <CameraRig
        isFullscreen={isFullscreen}
        reducedMotion={reducedMotion}
        resetTick={resetTick}
      />

      <LabelCollisionManager
        nodes={nodes}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onVisibleLabelsChange={setVisibleLabelIds}
      />

      {sourceEdges.map((edge) => {
        const a = nodeById.get(edge.from);
        const b = nodeById.get(edge.to);
        if (!a || !b) return null;
        const active = activeFocusId === a.id || activeFocusId === b.id;
        return (
          <Line
            key={`${edge.from}-${edge.to}`}
            points={[a.position, b.position]}
            color={
              active
                ? isDark
                  ? "#D19A72"
                  : "#B9815C"
                : isDark
                ? "#4D6D5B"
                : "#7A9484"
            }
            lineWidth={active ? 2.4 : 0.8}
            transparent
            opacity={active ? 0.95 : activeFocusId ? 0.08 : 0.16}
          />
        );
      })}

      {nodes.map((node) => {
        const isSelected = node.id === selectedId;
        const isConnected = connectedIds.has(node.id);
        const isDimmed =
          Boolean(activeFocusId) && !isSelected && !isConnected && node.id !== activeFocusId;

        return (
          <NetworkNode
            key={node.id}
            node={node}
            isSelected={isSelected}
            isConnected={isConnected}
            isDimmed={isDimmed}
            showLabel={
              visibleLabelIds.size > 0
                ? visibleLabelIds.has(node.id)
                : node.level === 1 || isSelected || node.id === hoveredId
            }
            reducedMotion={reducedMotion}
            theme={theme}
            onSelect={onSelect}
            onHoverChange={(id) => {
              setHoveredId(id);
              onHoverNode?.(id ? nodeById.get(id) ?? null : null);
            }}
          />
        );
      })}

      <OrbitControls
        enableRotate
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.85}
        enablePan={isFullscreen}
        enableZoom={!compact}
        minDistance={5}
        maxDistance={26}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI - 0.12}
        autoRotate={!reducedMotion && !isInteracting && !hoveredId && isVisible}
        autoRotateSpeed={0.42}
        onStart={() => setIsInteracting(true)}
        onEnd={() => setIsInteracting(false)}
      />
    </Canvas>
  );
}
