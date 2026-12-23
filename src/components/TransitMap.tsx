"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ReactFlow, Handle, Position, type Edge, type Node, type NodeProps } from "@xyflow/react";
import "@xyflow/react/dist/base.css";

export interface Stop {
  city: string;
  country: string;
  /** e.g. "Apr 2024" */
  when: string;
  href: string;
}

/**
 * Side trips, keyed by city name as stored on the post. They aren't in
 * Firestore, so they live here; each one comes from the post or from Patrick. Each is
 * drawn as its own spur off the station, not a chain, so the map never claims
 * an order the post doesn't.
 */
const SPURS: Record<string, string[]> = {
  "El Nido": ["Cebu", "Puerto Princesa", "Corong Corong", "Nacpan Beach"],
  Köln: ["Bleiswijk lab", "The Hague", "Frankfurt"],
  "Australian Coastal": ["Melbourne", "Mildura", "Brisbane", "Gold Coast", "Byron Bay", "K’gari", "Sydney"],
  Saigon: ["Dalat", "Da Nang"],
  Split: ["Zagreb"],
  Puna: ["Hilo", "Pahoa", "Red Road"],
};

type Kind = "station" | "latest" | "next" | "spur";
type Data = { label: string; sub?: string; href?: string; kind: Kind; side: "above" | "below" | "right" };

const SIDES = [Position.Top, Position.Right, Position.Bottom, Position.Left];
const DOT = 26;
const SPUR_DOT = 14;

function StationNode({ data }: NodeProps<Node<Data>>) {
  const { label, sub, href, kind, side } = data;
  const spur = kind === "spur";
  const size = spur ? SPUR_DOT : DOT;

  const dot =
    kind === "latest"
      ? "bg-yellow border-yellow"
      : kind === "next"
        ? "bg-bg border-ink border-dashed"
        : "bg-bg border-ink";

  const place =
    side === "right"
      ? "left-full top-1/2 -translate-y-1/2 ml-3 text-left"
      : side === "above"
        ? "bottom-full left-1/2 -translate-x-1/2 mb-3 text-center"
        : "top-full left-1/2 -translate-x-1/2 mt-3 text-center";

  const text = spur ? (
    <span className="label whitespace-nowrap">{label}</span>
  ) : (
    <span className="flex flex-col whitespace-nowrap">
      <span className={`font-black text-[22px] leading-none tracking-[-0.03em] ${kind === "next" ? "text-muted" : ""}`}>
        <span className="box-decoration-clone group-hover:bg-yellow group-hover:text-bg transition-colors">{label}</span>
      </span>
      {sub && <span className="label mt-1.5 text-muted">{sub}</span>}
    </span>
  );

  const body = (
    <>
      <span className={`block rounded-full ${spur ? "border-[3px]" : "border-[5px]"} ${dot}`} style={{ width: size, height: size }} />
      <span className={`absolute ${place}`}>{text}</span>
    </>
  );

  return (
    <>
      {SIDES.map((p) => (
        <Handle key={`t-${p}`} id={`t-${p}`} type="target" position={p} className="transit-handle" />
      ))}
      {SIDES.map((p) => (
        <Handle key={`s-${p}`} id={`s-${p}`} type="source" position={p} className="transit-handle" />
      ))}
      {href ? (
        <Link href={href} className="group relative block" aria-label={label}>
          {body}
        </Link>
      ) : (
        <span className="group relative block">{body}</span>
      )}
    </>
  );
}

const nodeTypes = { station: StationNode };

const line = (id: string, source: string, target: string, from: Position, to: Position, kind: "main" | "spur" | "next"): Edge => ({
  id,
  source,
  target,
  sourceHandle: `s-${from}`,
  targetHandle: `t-${to}`,
  type: kind === "spur" ? "step" : "straight",
  animated: kind === "next",
  style: {
    stroke: "var(--ink)",
    strokeWidth: kind === "spur" ? 3 : 6,
    strokeDasharray: kind === "next" ? "8 8" : undefined,
  },
});

function layout(stops: Stop[], next: { city: string; country: string }, vertical: boolean) {
  const nodes: Node<Data>[] = [];
  const edges: Edge[] = [];
  const all = [...stops.map((s, i) => ({ ...s, kind: (i === stops.length - 1 ? "latest" : "station") as Kind })), { city: next.city, country: next.country, when: "Next?", href: "", kind: "next" as Kind }];

  let flip = false; // alternates spurs above/below the line on desktop
  let y = 0; // running y for the vertical (phone) layout

  all.forEach((s, i) => {
    const id = `st-${i}`;
    const spurs = SPURS[s.city] ?? [];
    const up = spurs.length > 0 ? (flip = !flip) : i % 2 === 1;
    const pos = vertical ? { x: 0, y } : { x: i * 170, y: 0 };
    nodes.push({
      id,
      type: "station",
      position: pos,
      width: DOT,
      height: DOT,
      data: {
        label: s.kind === "next" ? `${s.city}?` : s.city,
        sub: `${s.country} · ${s.when}`,
        href: s.href || undefined,
        kind: s.kind,
        side: vertical ? "right" : up && spurs.length ? "below" : spurs.length ? "above" : up ? "above" : "below",
      },
    });

    if (i > 0) {
      const prev = `st-${i - 1}`;
      const kind = s.kind === "next" ? "next" : "main";
      edges.push(vertical ? line(`m${i}`, prev, id, Position.Bottom, Position.Top, kind) : line(`m${i}`, prev, id, Position.Right, Position.Left, kind));
    }

    spurs.forEach((name, k) => {
      const sid = `${id}-sp${k}`;
      const off = (DOT - SPUR_DOT) / 2;
      const spos = vertical
        ? { x: 40 + off, y: y + 50 + k * 28 }
        : { x: pos.x + off, y: up ? -(78 + k * 42) : DOT + 84 + k * 42 };
      nodes.push({ id: sid, type: "station", position: spos, width: SPUR_DOT, height: SPUR_DOT, data: { label: name, href: s.href, kind: "spur", side: "right" } });
      edges.push(
        vertical
          ? line(sid, id, sid, Position.Bottom, Position.Left, "spur")
          : up
            ? line(sid, id, sid, Position.Top, Position.Bottom, "spur")
            : line(sid, id, sid, Position.Bottom, Position.Top, "spur"),
      );
    });

    if (vertical) y += 66 + (spurs.length ? 16 + spurs.length * 28 : 0);
  });

  const ys = nodes.map((n) => n.position.y);
  const height = Math.max(...ys) - Math.min(...ys) + (vertical ? 40 : 120);
  return { nodes, edges, height };
}

/**
 * The route as a subway map: one line through every stop in the order lived,
 * side trips as spurs, the latest stop filled in, and a dashed line running
 * out to the next one. Built on React Flow, but locked: no pan, zoom or drag.
 */
export default function TransitMap({ stops, next }: { stops: Stop[]; next: { city: string; country: string } }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [vertical, setVertical] = useState<boolean | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setVertical(e.contentRect.width < 900));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { nodes, edges, height } = layout(stops, next, vertical ?? false);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div ref={wrap} className="transit-map w-full" style={{ height: vertical === null ? 520 : height }}>
      {vertical !== null && (
        <ReactFlow
          key={String(vertical)}
          nodes={nodes}
          edges={reduce ? edges.map((e) => ({ ...e, animated: false })) : edges}
          nodeTypes={nodeTypes}
          // Phone: pinned at 1:1 from the top-left, since fitView can't see the
          // labels hanging off the dots and shrinks everything. Desktop fits.
          {...(vertical
            ? { defaultViewport: { x: 4, y: 2, zoom: 1 } }
            : { fitView: true, fitViewOptions: { padding: { left: "60px", right: "120px", top: "70px", bottom: "70px" }, maxZoom: 1 } })}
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
