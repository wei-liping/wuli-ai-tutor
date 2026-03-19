import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import ForceGraph2D from "react-force-graph-2d";
import type { ForceGraphMethods } from "react-force-graph-2d";
import {
  X,
  Sparkles,
  ArrowRight,
  Lock,
  BookOpen,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  PHYSICS_NODES,
  PHYSICS_LINKS,
  GROUP_INFO,
  MASTERY_INFO,
  computeAllMastery,
} from "../data/treeData";
import type { KnowledgeNode, MasteryLevel } from "../data/treeData";

// ─── Types ───────────────────────────────────────────────

interface KnowledgeTreeProps {
  masteryMap: Record<string, number>;
  onNavigateToTutor?: (topic: string) => void;
}

type RuntimeNode = KnowledgeNode & {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
};

// ─── Visual Constants ────────────────────────────────────

const NODE_PALETTE: Record<
  MasteryLevel,
  {
    fill: string;
    stroke: string;
    glow: string;
    text: string;
    textDim: string;
  }
> = {
  0: {
    fill: "#2E2A4A",
    stroke: "#3D3860",
    glow: "transparent",
    text: "#6B6580",
    textDim: "#6B658040",
  },
  1: {
    fill: "#DC2626",
    stroke: "#EF4444",
    glow: "rgba(239, 68, 68, 0.25)",
    text: "#FCA5A5",
    textDim: "#FCA5A540",
  },
  2: {
    fill: "#D97706",
    stroke: "#F59E0B",
    glow: "rgba(245, 158, 11, 0.25)",
    text: "#FDE68A",
    textDim: "#FDE68A40",
  },
  3: {
    fill: "#059669",
    stroke: "#10B981",
    glow: "rgba(16, 185, 129, 0.3)",
    text: "#6EE7B7",
    textDim: "#6EE7B740",
  },
};

const EDGE_VISUAL: Record<
  number,
  {
    color: string;
    colorDim: string;
    width: number;
    dash: number[];
  }
> = {
  0: { color: "transparent", colorDim: "transparent", width: 0, dash: [] },
  1: {
    color: "rgba(107, 114, 128, 0.25)",
    colorDim: "rgba(107, 114, 128, 0.06)",
    width: 0.6,
    dash: [2, 6],
  },
  2: {
    color: "rgba(245, 158, 11, 0.40)",
    colorDim: "rgba(245, 158, 11, 0.08)",
    width: 1.4,
    dash: [5, 5],
  },
  3: {
    color: "rgba(16, 185, 129, 0.55)",
    colorDim: "rgba(16, 185, 129, 0.10)",
    width: 2.2,
    dash: [],
  },
};

const FORCE_DISTANCE: Record<number, number> = {
  0: 220,
  1: 160,
  2: 110,
  3: 65,
};
const FORCE_STRENGTH: Record<number, number> = {
  0: 0.01,
  1: 0.05,
  2: 0.2,
  3: 0.5,
};

// ─── Helpers ─────────────────────────────────────────────

function getConnectionStrength(sm: number, tm: number): number {
  return Math.min(sm, tm) as 0 | 1 | 2 | 3;
}

function getNodeId(ref: string | RuntimeNode): string {
  return typeof ref === "string" ? ref : ref.id;
}

// ─── Component ───────────────────────────────────────────

export const KnowledgeTree: React.FC<KnowledgeTreeProps> = ({
  masteryMap,
  onNavigateToTutor,
}) => {
  const fgRef = useRef<ForceGraphMethods<RuntimeNode>>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef<string | null>(null);
  const masteryRef = useRef<Record<string, MasteryLevel>>({});

  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [selectedNode, setSelectedNode] = useState<KnowledgeNode | null>(null);
  const [, setHoverTick] = useState(0); // triggers repaint on hover

  // ── Compute effective mastery ──
  const effectiveMastery = useMemo(
    () => computeAllMastery(masteryMap),
    [masteryMap],
  );

  useEffect(() => {
    masteryRef.current = effectiveMastery;
  }, [effectiveMastery]);

  // ── Build adjacency map ──
  const adjacencyMap = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    PHYSICS_NODES.forEach((n) => {
      map[n.id] = new Set();
    });
    PHYSICS_LINKS.forEach((e) => {
      map[e.source] = map[e.source] || new Set();
      map[e.target] = map[e.target] || new Set();
      map[e.source].add(e.target);
      map[e.target].add(e.source);
    });
    return map;
  }, []);

  // ── Graph data (stable reference — mastery read via ref) ──
  const graphData = useMemo(
    () => ({
      nodes: PHYSICS_NODES.map((n) => ({ ...n })),
      links: PHYSICS_LINKS.map((l) => ({ ...l })),
    }),
    [],
  );

  // ── Resize observer ──
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) setDimensions({ width, height });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // ── Configure forces when mastery changes ──
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;

    const m = masteryRef.current;
    fg.d3Force("link")
      ?.distance((link: any) => {
        const s = m[getNodeId(link.source)] || 0;
        const t = m[getNodeId(link.target)] || 0;
        return FORCE_DISTANCE[getConnectionStrength(s, t)];
      })
      .strength((link: any) => {
        const s = m[getNodeId(link.source)] || 0;
        const t = m[getNodeId(link.target)] || 0;
        return FORCE_STRENGTH[getConnectionStrength(s, t)];
      });

    fg.d3Force("charge")?.strength(-280);
    fg.d3ReheatSimulation();
  }, [effectiveMastery]);

  // ── Initial zoom to fit ──
  useEffect(() => {
    const timer = setTimeout(() => fgRef.current?.zoomToFit(600, 50), 800);
    return () => clearTimeout(timer);
  }, []);

  // ── Hover handler ──
  const onNodeHover = useCallback((node: any) => {
    hoveredRef.current = node?.id || null;
    if (containerRef.current) {
      containerRef.current.style.cursor = node ? "pointer" : "default";
    }
    setHoverTick((t) => t + 1);
  }, []);

  // ── Click handler ──
  const onNodeClick = useCallback((node: any) => {
    setSelectedNode(node as KnowledgeNode);
  }, []);

  // ── Custom node renderer ──
  const paintNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const n = node as RuntimeNode;
      if (n.x == null || n.y == null) return;

      const mastery = (masteryRef.current[n.id] || 0) as MasteryLevel;
      const palette = NODE_PALETTE[mastery];
      const radius = Math.sqrt(n.val || 10) * 2;

      const hovered = hoveredRef.current;
      const isHovered = hovered === n.id;
      const isNeighbor = hovered ? adjacencyMap[hovered]?.has(n.id) : false;
      const isDimmed = hovered != null && !isHovered && !isNeighbor;
      const alpha = isDimmed ? 0.12 : 1;

      ctx.globalAlpha = alpha;

      // Outer glow
      if (mastery > 0 && !isDimmed) {
        const glowRadius = radius + (isHovered ? 8 : 4);
        const gradient = ctx.createRadialGradient(
          n.x,
          n.y,
          radius * 0.5,
          n.x,
          n.y,
          glowRadius,
        );
        gradient.addColorStop(0, palette.glow);
        gradient.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Main circle
      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = palette.fill;
      ctx.fill();

      // Stroke
      if (isHovered) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
      } else if (mastery > 0) {
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = 1 / globalScale;
        ctx.stroke();
      }

      // Lock icon for locked nodes
      if (mastery === 0 && !isDimmed) {
        const iconSize = radius * 0.7;
        ctx.fillStyle = "#4B556380";
        ctx.font = `${iconSize}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔒", n.x, n.y);
      }

      // Label
      const baseFontSize = isHovered ? 13 : 10;
      const fontSize = baseFontSize / globalScale;
      if (fontSize > 1.5) {
        ctx.font = `bold ${fontSize}px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = isDimmed ? palette.textDim : palette.text;
        ctx.fillText(n.label, n.x, n.y + radius + 3 / globalScale);
      }

      ctx.globalAlpha = 1;
    },
    [adjacencyMap],
  );

  // ── Custom link renderer ──
  const paintLink = useCallback(
    (link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const source = link.source as RuntimeNode;
      const target = link.target as RuntimeNode;
      if (
        source?.x == null ||
        source?.y == null ||
        target?.x == null ||
        target?.y == null
      )
        return;

      const sm = masteryRef.current[source.id] || 0;
      const tm = masteryRef.current[target.id] || 0;
      const strength = getConnectionStrength(sm, tm);
      if (strength === 0) return;

      const style = EDGE_VISUAL[strength];

      const hovered = hoveredRef.current;
      const isRelevant =
        !hovered || hovered === source.id || hovered === target.id;
      const edgeStyle = isRelevant
        ? style
        : { ...style, color: style.colorDim };

      ctx.beginPath();
      ctx.moveTo(source.x, source.y);
      ctx.lineTo(target.x, target.y);
      ctx.strokeStyle = edgeStyle.color;
      ctx.lineWidth = style.width / globalScale;
      if (style.dash.length > 0) {
        ctx.setLineDash(style.dash.map((d) => d / globalScale));
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    },
    [],
  );

  // ── Particle config for mastered connections ──
  const getParticleCount = useCallback((link: any) => {
    const sm = masteryRef.current[getNodeId(link.source)] || 0;
    const tm = masteryRef.current[getNodeId(link.target)] || 0;
    const strength = getConnectionStrength(sm, tm);
    return strength === 3 ? 3 : strength === 2 ? 1 : 0;
  }, []);

  const getParticleColor = useCallback((link: any) => {
    const sm = masteryRef.current[getNodeId(link.source)] || 0;
    const tm = masteryRef.current[getNodeId(link.target)] || 0;
    const strength = getConnectionStrength(sm, tm);
    return strength === 3
      ? "rgba(16, 185, 129, 0.8)"
      : "rgba(245, 158, 11, 0.6)";
  }, []);

  // ── Detail panel data ──
  const selectedDetail = useMemo(() => {
    if (!selectedNode) return null;
    const mastery = effectiveMastery[selectedNode.id] || 0;
    const group = GROUP_INFO[selectedNode.group];

    const prereqs = PHYSICS_LINKS.filter(
      (e) => e.target === selectedNode.id && e.type === "prerequisite",
    )
      .map((e) => ({
        node: PHYSICS_NODES.find((n) => n.id === e.source)!,
        mastery: effectiveMastery[e.source] || 0,
      }))
      .filter((p) => p.node);

    const related = PHYSICS_LINKS.filter(
      (e) =>
        (e.source === selectedNode.id || e.target === selectedNode.id) &&
        e.type === "related",
    )
      .map((e) => {
        const otherId = e.source === selectedNode.id ? e.target : e.source;
        return {
          node: PHYSICS_NODES.find((n) => n.id === otherId)!,
          mastery: effectiveMastery[otherId] || 0,
        };
      })
      .filter((r) => r.node);

    const dependents = PHYSICS_LINKS.filter(
      (e) => e.source === selectedNode.id && e.type === "prerequisite",
    )
      .map((e) => ({
        node: PHYSICS_NODES.find((n) => n.id === e.target)!,
        mastery: effectiveMastery[e.target] || 0,
      }))
      .filter((d) => d.node);

    return { mastery, group, prereqs, related, dependents };
  }, [selectedNode, effectiveMastery]);

  // ── Mastery stats ──
  const stats = useMemo(() => {
    const counts = { 0: 0, 1: 0, 2: 0, 3: 0 };
    Object.values(effectiveMastery).forEach((m) => {
      counts[m as MasteryLevel]++;
    });
    return counts;
  }, [effectiveMastery]);

  const MasteryDot: React.FC<{ level: MasteryLevel; size?: number }> = ({
    level,
    size = 8,
  }) => (
    <span
      className="inline-block rounded-full flex-shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: MASTERY_INFO[level].color,
        boxShadow:
          level > 0 ? `0 0 ${size}px ${MASTERY_INFO[level].color}40` : "none",
      }}
    />
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-[#13111C] overflow-hidden"
    >
      {/* Force Graph */}
      <ForceGraph2D
        ref={fgRef as any}
        width={dimensions.width}
        height={dimensions.height}
        graphData={graphData}
        nodeId="id"
        nodeLabel=""
        nodeRelSize={2}
        nodeVal="val"
        nodeCanvasObject={paintNode}
        nodeCanvasObjectMode={() => "replace"}
        linkCanvasObject={paintLink}
        linkCanvasObjectMode={() => "replace"}
        linkDirectionalParticles={getParticleCount}
        linkDirectionalParticleSpeed={0.006}
        linkDirectionalParticleWidth={2.5}
        linkDirectionalParticleColor={getParticleColor}
        onNodeHover={onNodeHover}
        onNodeClick={onNodeClick}
        enableNodeDrag={true}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        cooldownTime={3000}
        backgroundColor="#13111C"
      />

      {/* ── Legend (top-left) ── */}
      <div className="absolute top-4 left-4 bg-[#1A1726]/80 backdrop-blur-md rounded-2xl border border-[#2E2A4A] px-5 py-4 pointer-events-none select-none">
        <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.15em] mb-3">
          知识星图
        </h3>
        <div className="space-y-2">
          {([3, 2, 1, 0] as MasteryLevel[]).map((level) => (
            <div key={level} className="flex items-center gap-2.5">
              <MasteryDot level={level} />
              <span className="text-[12px] text-gray-400">
                {MASTERY_INFO[level].label}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-0 border-t-2 border-emerald-500/60 border-solid" />
            <span className="text-[11px] text-gray-500">融会贯通</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-0 border-t border-amber-500/50 border-dashed" />
            <span className="text-[11px] text-gray-500">正在融合</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-0 border-t border-gray-500/30 border-dotted" />
            <span className="text-[11px] text-gray-500">初步联系</span>
          </div>
        </div>
      </div>

      {/* ── Stats (top-right) ── */}
      <div className="absolute top-4 right-4 bg-[#1A1726]/80 backdrop-blur-md rounded-2xl border border-[#2E2A4A] px-5 py-4 pointer-events-none select-none">
        <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.15em] mb-3">
          掌握概览
        </h3>
        <div className="flex items-end gap-3">
          <div className="text-center">
            <div className="text-2xl font-black text-emerald-400">
              {stats[3]}
            </div>
            <div className="text-[10px] text-gray-500">已掌握</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-amber-400">{stats[2]}</div>
            <div className="text-[10px] text-gray-500">掌握中</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-red-400">{stats[1]}</div>
            <div className="text-[10px] text-gray-500">未掌握</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-gray-500">{stats[0]}</div>
            <div className="text-[10px] text-gray-500">未解锁</div>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-3 w-full h-1.5 bg-gray-800 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-emerald-500 transition-all duration-700"
            style={{ width: `${(stats[3] / PHYSICS_NODES.length) * 100}%` }}
          />
          <div
            className="h-full bg-amber-500 transition-all duration-700"
            style={{ width: `${(stats[2] / PHYSICS_NODES.length) * 100}%` }}
          />
          <div
            className="h-full bg-red-500 transition-all duration-700"
            style={{ width: `${(stats[1] / PHYSICS_NODES.length) * 100}%` }}
          />
        </div>
      </div>

      {/* ── Detail Panel (right slide-in) ── */}
      {selectedNode && selectedDetail && (
        <>
          <div
            className="absolute inset-0 bg-black/30 z-10"
            onClick={() => setSelectedNode(null)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-[340px] bg-[#1A1726]/95 backdrop-blur-xl border-l border-[#2E2A4A] z-20 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <span
                    className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold"
                    style={{
                      backgroundColor: selectedDetail.group.color + "20",
                      color: selectedDetail.group.color,
                    }}
                  >
                    {selectedDetail.group.label}
                  </span>
                  <h2 className="text-xl font-black text-white">
                    {selectedNode.label}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Mastery Badge */}
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl ${MASTERY_INFO[selectedDetail.mastery as MasteryLevel].bgClass}`}
              >
                {selectedDetail.mastery === 0 && <Lock size={16} />}
                {selectedDetail.mastery === 1 && <AlertCircle size={16} />}
                {selectedDetail.mastery === 2 && <Sparkles size={16} />}
                {selectedDetail.mastery === 3 && <CheckCircle2 size={16} />}
                <span className="font-bold text-sm">
                  {MASTERY_INFO[selectedDetail.mastery as MasteryLevel].label}
                </span>
              </div>

              {/* Description */}
              {selectedNode.description && (
                <p className="text-sm text-gray-400 leading-relaxed">
                  {selectedNode.description}
                </p>
              )}

              {/* Prerequisites */}
              {selectedDetail.prereqs.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-[0.12em] mb-2">
                    前置知识
                  </h4>
                  <div className="space-y-1.5">
                    {selectedDetail.prereqs.map((p) => (
                      <button
                        key={p.node.id}
                        onClick={() => setSelectedNode(p.node)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                      >
                        <MasteryDot level={p.mastery as MasteryLevel} />
                        <span className="text-sm text-gray-300">
                          {p.node.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dependents */}
              {selectedDetail.dependents.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-[0.12em] mb-2">
                    后续知识
                  </h4>
                  <div className="space-y-1.5">
                    {selectedDetail.dependents.map((d) => (
                      <button
                        key={d.node.id}
                        onClick={() => setSelectedNode(d.node)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                      >
                        <MasteryDot level={d.mastery as MasteryLevel} />
                        <span className="text-sm text-gray-300">
                          {d.node.label}
                        </span>
                        <ArrowRight
                          size={12}
                          className="ml-auto text-gray-600"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Related */}
              {selectedDetail.related.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-[0.12em] mb-2">
                    关联知识
                  </h4>
                  <div className="space-y-1.5">
                    {selectedDetail.related.map((r) => (
                      <button
                        key={r.node.id}
                        onClick={() => setSelectedNode(r.node)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                      >
                        <MasteryDot level={r.mastery as MasteryLevel} />
                        <span className="text-sm text-gray-300">
                          {r.node.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action */}
              {selectedDetail.mastery > 0 && onNavigateToTutor && (
                <button
                  onClick={() => {
                    onNavigateToTutor(selectedNode.label);
                    setSelectedNode(null);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-violet-500 hover:bg-violet-600 text-white font-bold rounded-xl transition-colors active:scale-[0.97]"
                >
                  <BookOpen size={16} />
                  去学习这个知识点
                </button>
              )}
              {selectedDetail.mastery === 0 && (
                <div className="text-center py-3 text-gray-600 text-sm">
                  <Lock size={14} className="inline mr-1.5 -mt-0.5" />
                  先掌握前置知识来解锁
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
