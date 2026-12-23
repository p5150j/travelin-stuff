"use client";

import { useEffect, useRef, useState } from "react";
import { ReactFlow, Handle, Position, MarkerType, BaseEdge, type Node, type Edge, type NodeProps, type EdgeProps } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import { GEAR, RIG_POINTS, WIRES, type WireKind } from "@/lib/gear";

/* The bag as a wiring diagram: power on the left feeding the dish, the dish
   feeding the desk. Built from lib/gear.ts, so the list and the picture never
   drift apart. Clicking a node jumps to its card below. */

type Data = { short: string; kind: string; anchor?: string; dim: boolean };

const SIZE = {
  desktop: { w: 150, h: 60, dx: 190, dy: 100 },
  phone: { w: 106, h: 58, dx: 122, dy: 92 },
};

const SIDES = [Position.Top, Position.Right, Position.Bottom, Position.Left];

function RigNode({ data }: NodeProps<Node<Data>>) {
  const { short, kind, anchor, dim } = data;
  const look = `flex h-full w-full flex-col justify-between border-2 border-ink bg-bg px-2.5 py-1.5 text-left transition-[opacity,background-color,color] ${
    dim ? "opacity-25" : ""
  } ${anchor ? "hover:bg-yellow hover:text-bg" : "border-dashed"}`;
  const body = (
    <>
      <span className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-80">{kind}</span>
      <span className="font-bold text-[13px] leading-[1.1] tracking-[-0.01em]">{short}</span>
    </>
  );
  return (
    <>
      {SIDES.map((p) => (
        <Handle key={`t-${p}`} id={`t-${p}`} type="target" position={p} className="rig-handle" />
      ))}
      {SIDES.map((p) => (
        <Handle key={`s-${p}`} id={`s-${p}`} type="source" position={p} className="rig-handle" />
      ))}
      {anchor ? (
        <a href={`#${anchor}`} className={look}>
          {body}
        </a>
      ) : (
        <span className={look}>{body}</span>
      )}
    </>
  );
}

const nodeTypes = { rig: RigNode };

/** Out, across, in, turning at the midpoint. Every desk wire shares one trunk line, so the bus reads as one wire. */
function BusEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, style }: EdgeProps) {
  const path =
    sourcePosition === Position.Bottom
      ? `M${sourceX},${sourceY}V${(sourceY + targetY) / 2}H${targetX}V${targetY}`
      : `M${sourceX},${sourceY}H${(sourceX + targetX) / 2}V${targetY}H${targetX}`;
  return <BaseEdge path={path} style={style} />;
}

/** Like the bus, but turns in the last gap before the target, so it can run past the nodes in between. */
const LATE = 20;
function LateEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, style, markerEnd }: EdgeProps) {
  const path =
    sourcePosition === Position.Bottom
      ? `M${sourceX},${sourceY}V${targetY - LATE}H${targetX}V${targetY}`
      : `M${sourceX},${sourceY}H${targetX - LATE}V${targetY}H${targetX}`;
  return <BaseEdge path={path} style={style} markerEnd={markerEnd} />;
}

const edgeTypes = { bus: BusEdge, late: LateEdge };

const STROKE: Record<WireKind, { width: number; dash?: string; animated: boolean }> = {
  power: { width: 2.5, animated: false },
  data: { width: 2, animated: true },
  video: { width: 1, animated: false },
};

/** The phone layout is the desktop grid turned on its side, so its wire sides are too. */
const TURN: Record<Position, Position> = {
  [Position.Right]: Position.Bottom,
  [Position.Left]: Position.Top,
  [Position.Bottom]: Position.Right,
  [Position.Top]: Position.Left,
};

/**
 * The sides a wire leaves and enters by: whichever way the other node mostly
 * lies on the desktop grid. Screen and input wires always drop down, so the
 * desk gear hangs off the hub as one bus instead of riding the power line.
 */
function sides([ac, ar]: [number, number], [bc, br]: [number, number], drop: boolean): [Position, Position] {
  const dx = bc - ac;
  const dy = br - ar;
  if (!drop && Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? [Position.Right, Position.Left] : [Position.Left, Position.Right];
  return dy >= 0 ? [Position.Bottom, Position.Top] : [Position.Top, Position.Bottom];
}

function layout(mode: "desktop" | "phone", focus: string | null, reduce: boolean) {
  const s = SIZE[mode];
  const points = [
    ...GEAR.filter((g) => g.at).map((g) => ({ id: g.id, short: g.short, kind: g.group, at: g.at!, anchor: `gear-${g.id}` })),
    ...RIG_POINTS.map((p) => ({ ...p, anchor: undefined })),
  ];
  const near = new Set(focus ? [focus, ...WIRES.flatMap(([a, b]) => (a === focus ? [b] : b === focus ? [a] : []))] : []);

  const grid = new Map<string, [number, number]>();
  const nodes: Node<Data>[] = points.map((p) => {
    const [c, r] = mode === "desktop" ? p.at : [p.at[1], p.at[0]];
    const position = { x: c * s.dx, y: r * s.dy };
    grid.set(p.id, p.at);
    return {
      id: p.id,
      type: "rig",
      position,
      width: s.w,
      height: s.h,
      data: { short: p.short, kind: p.kind, anchor: p.anchor, dim: !!focus && !near.has(p.id) },
    };
  });

  const edges: Edge[] = WIRES.filter(([a, b]) => grid.has(a) && grid.has(b)).map(([a, b, kind, late]) => {
    const [from, to] = sides(grid.get(a)!, grid.get(b)!, kind === "video").map((p) => (mode === "desktop" ? p : TURN[p]));
    const st = STROKE[kind];
    const lit = !focus || a === focus || b === focus;
    return {
      id: `${a}-${b}`,
      source: a,
      target: b,
      sourceHandle: `s-${from}`,
      targetHandle: `t-${to}`,
      type: late ? "late" : kind === "video" ? "bus" : "smoothstep",
      pathOptions: { borderRadius: 0 },
      animated: st.animated && !reduce,
      style: { stroke: "var(--ink)", strokeWidth: st.width, strokeDasharray: st.dash, opacity: lit ? 1 : 0.15 },
      markerEnd: kind === "video" ? undefined : { type: MarkerType.ArrowClosed, color: "#FDE102", width: 12, height: 12 },
    };
  });

  const maxX = Math.max(...nodes.map((n) => n.position.x + s.w));
  const maxY = Math.max(...nodes.map((n) => n.position.y + s.h));
  return { nodes, edges, width: maxX, height: maxY };
}

export default function GearRig() {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<number | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [reduce] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mode = box === null ? null : box < 760 ? "phone" : "desktop";
  const { nodes, edges, width, height } = layout(mode ?? "desktop", focus, reduce);
  // fitView shrinks the diagram to the column; shrink the box with it so there's no dead space above and below.
  const fitted = box === null ? 420 : Math.ceil(height * Math.min(1, box / width)) + 8;

  return (
    <div ref={wrap} className="rig-flow w-full" style={{ height: fitted }}>
      {mode && (
        <ReactFlow
          key={mode}
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{ padding: 0.02, maxZoom: 1 }}
          onNodeMouseEnter={(_, n) => setFocus(n.id)}
          onNodeMouseLeave={() => setFocus(null)}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={false}
          panOnScroll={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          proOptions={{ hideAttribution: true }}
        />
      )}
    </div>
  );
}
