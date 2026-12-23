"use client";

import { useEffect, useRef, useState } from "react";

/* Pixel art, facing left. '#' is a filled pixel; the gap in row 2 is the eye.
   BODY is shared, the two LEGS frames alternate while it runs. */
const BODY = [
  "..######....................",
  ".########...................",
  "##.#######..................",
  "##########..................",
  "#########...................",
  "...#######..................",
  ".....######.................",
  "......######..............##",
  ".......#############.....###",
  "........##################..",
  "........#################...",
  "......##.##############.....",
  ".....#...#############......",
  "..........##########........",
  "...........###..###.........",
];
const LEGS = [
  [
    "..........###....###........",
    ".........###......###.......",
    "........###........##.......",
    ".......####.......####......",
  ],
  [
    "...........###..###.........",
    "............####.##.........",
    "............###..##.........",
    "...........####.####........",
  ],
];
const W = BODY[0].length;
const H = BODY.length + LEGS[0].length;
/** Rows of head that show above the bottom edge while it peeks. */
const HEAD_ROWS = 7;

/** One <rect> per horizontal run of '#', so the SVG stays small. */
function pixels(rows: string[], yOffset = 0) {
  const rects: React.ReactElement[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== "#") continue;
      let end = x;
      while (row[end + 1] === "#") end++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y + yOffset} width={end - x + 1} height={1} />);
      x = end;
    }
  });
  return rects;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * A velociraptor that lives under the bottom of the screen. The first time the
 * footer scrolls into view it pokes its head up, looks around, hops out and
 * sprints off the left edge. Once per page view; skipped under reduced motion.
 * Decorative only: aria-hidden and pointer-events: none.
 */
export default function Raptor() {
  const ref = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const footer = el?.closest("footer");
    if (!el || !footer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const go = async () => {
      const px = window.innerWidth < 640 ? 4 : 5;
      const w = W * px;
      const h = H * px;
      const x = Math.round(window.innerWidth * 0.72);
      const at = (dx: number, dy: number, flip = 1) => `translate(${dx}px, ${dy}px) scaleX(${flip})`;
      const step = (from: string, to: string, ms: number, easing = "ease-out") =>
        el.animate([{ transform: from }, { transform: to }], { duration: ms, easing, fill: "forwards" }).finished;

      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.visibility = "visible";

      const hidden = h;
      const peek = h - HEAD_ROWS * px;
      await step(at(x, hidden), at(x, peek), 450);
      await wait(700);
      await step(at(x, peek), at(x, peek, -1), 1, "steps(1)"); // look back
      await wait(600);
      await step(at(x, peek, -1), at(x, peek), 1, "steps(1)");
      await wait(350);
      await step(at(x, peek), at(x, peek + 2 * px), 120); // crouch
      await step(at(x, peek + 2 * px), at(x, -3 * px), 180); // hop out
      if (cancelled) return;
      setRunning(true);
      await step(at(x, -3 * px), at(x - 2 * px, 0), 120, "ease-in");
      const distance = x + w + 40;
      await step(at(x - 2 * px, 0), at(-w - 40, 0), distance * 2.4, "linear");
      if (!cancelled) {
        setRunning(false);
        el.style.visibility = "hidden";
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        go();
      },
      { threshold: 0.6 },
    );
    io.observe(footer);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={`raptor ${running ? "raptor-running" : ""}`} aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="crispEdges">
        <g>{pixels(BODY)}</g>
        <g className="raptor-legs-a">{pixels(LEGS[0], BODY.length)}</g>
        <g className="raptor-legs-b">{pixels(LEGS[1], BODY.length)}</g>
      </svg>
    </div>
  );
}
