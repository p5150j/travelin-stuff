"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DeckGL from "@deck.gl/react";
import { _GlobeView as GlobeView, _GlobeViewport as GlobeViewport, type PickingInfo } from "@deck.gl/core";
import { GeoJsonLayer, PathLayer, ScatterplotLayer, SolidPolygonLayer, TextLayer } from "@deck.gl/layers";
import { TripsLayer } from "@deck.gl/geo-layers";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import land110 from "world-atlas/land-110m.json";
import { setGlobeFocus, useGlobeFocus } from "@/lib/globe-focus";

export interface Pin {
  city: string;
  when: string;
  href: string;
  cover: string;
  lat: number;
  lon: number;
}

export interface GlobeProps {
  pins: Pin[];
  /** Where the faint "next" leg lands; null hides it. */
  next: { city: string; lat: number; lon: number } | null;
}

/* Palette as RGB, because WebGL can't read CSS variables. These mirror
   --yellow and --bg in globals.css; keep them in step. The sphere and land sit
   a step or two off the page ground so the earth's edge reads. */
const YELLOW: [number, number, number] = [253, 225, 2];
const GROUND: [number, number, number] = [17, 17, 17];
const OCEAN: [number, number, number] = [24, 24, 24];
const LAND: [number, number, number] = [46, 46, 46];

/** Seconds for one pulse to fly one leg; the whole route replays on a loop. */
const LEG_SECONDS = 1.6;
const SAMPLES = 48;
/** Idle spin in degrees of longitude per second: a full turn in about six minutes. */
const SPIN = 1;
/** Resting zoom, and how much closer a selected city brings the camera. */
const ZOOM = { wide: 1.97, narrow: 1.2, closer: 0.35 };
/** How far out the entrance starts, in zoom levels, and how long it takes. */
const DIVE = { from: 1.6, seconds: 1.8 };
/** GlobeView draws the earth 1/cos(latitude) bigger as the camera tilts; this zoom offset cancels it, so a picked city far north doesn't blow the globe out of the frame. */
const level = (lat: number) => Math.log2(Math.cos((lat * Math.PI) / 180));
/** Built once: "auto" would rebuild the font atlas whenever the labels change. */
const LABEL_CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "öóéèáíúñçãõ’→·";

const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
const LAND_GEOJSON = feature(topo, topo.objects.land);
const SPHERE = [[[-180, 89.9], [180, 89.9], [180, -89.9], [-180, -89.9]]];
/** Depth-test everything so legs and names on the far side hide behind the earth. */
const SOLID = { depthWriteEnabled: true, depthCompare: "less-equal" } as const;

type LonLat = [number, number];
type Leg = { path: [number, number, number][]; ts: number[]; from: number; to: number; next: boolean };
type View = { longitude: number; latitude: number; zoom: number };

/**
 * A great-circle path that lifts off the surface in the middle, so a leg reads
 * as a flight rather than a line painted on the map. The lift scales with the
 * distance but stays low: these hug the earth instead of looping over it.
 */
function flightPath(a: LonLat, b: LonLat): [number, number, number][] {
  const r = Math.PI / 180;
  const toVec = ([lon, lat]: LonLat) => [Math.cos(lat * r) * Math.cos(lon * r), Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r)];
  const va = toVec(a);
  const vb = toVec(b);
  const omega = Math.acos(Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
  const peak = Math.max(150_000, omega * 6_371_000 * 0.06);
  const out: [number, number, number][] = [];
  let prevLon = a[0];
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    const s0 = omega ? Math.sin((1 - t) * omega) / Math.sin(omega) : 1 - t;
    const s1 = omega ? Math.sin(t * omega) / Math.sin(omega) : t;
    const x = s0 * va[0] + s1 * vb[0];
    const y = s0 * va[1] + s1 * vb[1];
    const z = s0 * va[2] + s1 * vb[2];
    let lon = Math.atan2(y, x) / r;
    // Keep longitude continuous across the antimeridian, or the path rings the globe.
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    prevLon = lon;
    out.push([lon, Math.atan2(z, Math.hypot(x, y)) / r, peak * Math.sin(Math.PI * t)]);
  }
  return out;
}

/** Shortest signed distance between two longitudes. */
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
/** A damped spring: dives past the mark (~19%), springs back, settles. Lands on 1 at p = 1. */
function bounce(p: number) {
  return p >= 1 ? 1 : 1 - Math.exp(-5 * p) * Math.cos(3 * Math.PI * p);
}
/** The globe's on-screen diameter. GlobeView scales by 1/cos(latitude), so measure at the equator with the zoom carried there. */
function globeDiameter(w: number, h: number, v: View) {
  try {
    const zoom = v.zoom - Math.log2(Math.cos((v.latitude * Math.PI) / 180));
    const vp = new GlobeViewport({ width: w, height: h, longitude: v.longitude, latitude: 0, zoom });
    return Math.round(2 * Math.abs(vp.project([v.longitude + 90, 0])[0] - w / 2));
  } catch {
    return 0;
  }
}

function escape(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

/**
 * The route on a slowly turning globe. Quiet land and sea; every leg a low
 * flight path in the order lived; a pulse of light replaying the trip stop to
 * stop; a faint leg out to the next stop. It dives in once on load.
 *
 * Pick a city (the chips under it, a dot, or "Show on the globe" in the list)
 * and the camera flies there, lights that city's legs in and out, and dims the
 * rest; the caption says what you're looking at. Hover a dot for its cover
 * card; click it to open the post.
 *
 * Desktop can drag the globe (the spin stops once you do). Touch gets no
 * controller, so a swipe scrolls the page; taps still work. Reduced motion: no
 * dive, spin or pulse, and the camera jumps instead of flying.
 */
export default function GlobeScene({ pins, next }: GlobeProps) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  // Browser-only component (see CitiesGlobe), so window is safe in initialisers.
  const [touch] = useState(() => window.matchMedia("(hover: none)").matches);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [pane, setPane] = useState({ w: 0, h: 0 });
  const [t, setT] = useState(0);
  const focus = useGlobeFocus();
  const focusIdx = pins.findIndex((p) => p.city === focus);

  const narrow = pane.w > 0 && pane.w < 640;
  const rest = narrow ? ZOOM.narrow : ZOOM.wide;
  const start = useMemo(() => pins.reduce((a, p) => a + p.lon, 0) / Math.max(pins.length, 1), [pins]);

  // The opening view: the dive starts DIVE.from zoom levels out from rest.
  const [first] = useState<View>(() => ({ longitude: start, latitude: 18, zoom: rest - (reduced ? 0 : DIVE.from) }));
  const viewRef = useRef<View>(first);
  const [view, setViewState] = useState<View>(first);
  const setView = (v: View) => {
    viewRef.current = v;
    setViewState(v);
  };
  const touched = useRef(false);
  // The entrance waits for both the first frame and the globe being on screen.
  const dive = useRef<{ t0: number; p: number; loaded: boolean; seen: boolean } | null>(
    reduced ? null : { t0: Infinity, p: 0, loaded: false, seen: false },
  );
  const arm = () => {
    const d = dive.current;
    if (d && d.loaded && d.seen && d.t0 === Infinity) d.t0 = performance.now() + 150;
  };
  // The animation loop reads these through refs, synced after each render.
  const restRef = useRef(rest);
  const focusRef = useRef<Pin | null>(null);
  useEffect(() => {
    restRef.current = rest;
    focusRef.current = focusIdx >= 0 ? pins[focusIdx] : null;
  }, [rest, focusIdx, pins]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setPane({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || !dive.current) return;
        dive.current.seen = true;
        arm();
        io.disconnect();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Reduced motion: jump straight to a picked city, or back to rest.
  useEffect(() => {
    if (!reduced) return;
    const f = focusRef.current;
    setView(f ? { longitude: f.lon, latitude: f.lat, zoom: restRef.current + ZOOM.closer + level(f.lat) } : { ...viewRef.current, latitude: 18, zoom: restRef.current });
  }, [reduced, focus, rest]);

  // One clock: the pulse, the dive, the fly-to and the idle spin.
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    let last = 0;
    const tick = (ms: number) => {
      const dt = Math.min(50, last ? ms - last : 16) / 1000;
      last = ms;
      setT((x) => x + dt);
      const v = viewRef.current;
      const f = focusRef.current;
      const goal = f
        ? { longitude: f.lon, latitude: f.lat, zoom: restRef.current + ZOOM.closer + level(f.lat) }
        : touched.current
          ? null
          : { longitude: v.longitude, latitude: 18, zoom: restRef.current };
      const d = dive.current;
      if (d && !f) {
        // Held out wide (just spinning) until armed, then the spring. Progress
        // is by rendered time, so a slow first frame can't swallow it.
        if (ms >= d.t0) d.p = Math.min(1, d.p + dt / DIVE.seconds);
        const from = restRef.current - DIVE.from;
        setView({ ...v, longitude: v.longitude + SPIN * dt, zoom: from + DIVE.from * bounce(d.p) });
        if (d.p >= 1) dive.current = null;
      } else if (goal) {
        dive.current = null;
        // ease the remaining distance, framerate-independent
        const k = 1 - Math.pow(0.0025, dt);
        const spin = f || touched.current ? 0 : SPIN * dt;
        setView({
          longitude: v.longitude + wrap(goal.longitude - v.longitude) * k + spin,
          latitude: v.latitude + (goal.latitude - v.latitude) * k,
          zoom: v.zoom + (goal.zoom - v.zoom) * k,
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  const legs: Leg[] = useMemo(() => {
    const stops: LonLat[] = pins.map((p) => [p.lon, p.lat]);
    if (next) stops.push([next.lon, next.lat]);
    return stops.slice(1).map((to, i) => {
      const path = flightPath(stops[i], to);
      return { path, ts: path.map((_, k) => i + k / SAMPLES), from: i, to: i + 1, next: !!next && i === stops.length - 2 };
    });
  }, [pins, next]);

  const focused = focusIdx >= 0;
  const lit = (l: Leg) => !focused || l.from === focusIdx || l.to === focusIdx;
  const near = (i: number) => !focused || i === focusIdx || Math.abs(i - focusIdx) === 1;

  // The pulse flies the real legs (only the lit ones when a city is picked),
  // then pauses a beat. Each runs twice, one loop apart, so the wrap never snaps.
  const flown = legs.filter((l) => !l.next && lit(l));
  const loop = legs.filter((l) => !l.next).length + 1;
  const now = ((t / LEG_SECONDS) % loop + loop) % loop;
  const trips = flown.flatMap((l) => [l, { ...l, ts: l.ts.map((x) => x - loop) }]);
  const breathe = 1 + 0.25 * Math.sin((t * 2 * Math.PI) / 2.2);

  const layers = [
    new SolidPolygonLayer({ id: "sea", data: [{ polygon: SPHERE }], getPolygon: (d) => d.polygon, getFillColor: OCEAN, parameters: SOLID }),
    new GeoJsonLayer({ id: "land", data: LAND_GEOJSON, filled: true, stroked: false, getFillColor: LAND, parameters: SOLID }),
    new PathLayer<Leg>({
      id: "legs",
      data: legs,
      getPath: (d) => d.path,
      getColor: (d) => [...YELLOW, d.next ? 55 : focused ? (lit(d) ? 255 : 28) : reduced ? 220 : 110],
      getWidth: (d) => (d.next ? 1.5 : focused && lit(d) ? 3 : 2),
      widthUnits: "pixels",
      capRounded: true,
      jointRounded: true,
      parameters: SOLID,
      updateTriggers: { getColor: [focusIdx], getWidth: [focusIdx] },
    }),
    ...(reduced
      ? []
      : [
          new TripsLayer<Leg>({
            id: "pulse",
            data: trips,
            getPath: (d) => d.path,
            getTimestamps: (d) => d.ts,
            getColor: YELLOW,
            currentTime: now,
            trailLength: 0.55,
            fadeTrail: true,
            getWidth: 4,
            widthUnits: "pixels",
            capRounded: true,
            jointRounded: true,
            parameters: SOLID,
            updateTriggers: { currentTime: [now] },
          }),
        ]),
    new ScatterplotLayer<Pin>({
      id: "stops",
      data: pins,
      pickable: true,
      getPosition: (d) => [d.lon, d.lat],
      getRadius: (d) => (pins.indexOf(d) === focusIdx ? 8 * breathe : 6),
      radiusUnits: "pixels",
      getFillColor: (_, { index }) => [...YELLOW, near(index) ? 255 : 70],
      stroked: true,
      getLineColor: GROUND,
      lineWidthMinPixels: 2,
      parameters: SOLID,
      updateTriggers: { getRadius: [focusIdx, breathe], getFillColor: [focusIdx] },
    }),
    new TextLayer<Pin>({
      id: "names",
      data: pins,
      pickable: true,
      getPosition: (d) => [d.lon, d.lat],
      getText: (d) => d.city,
      getColor: (_, { index }) => [...YELLOW, near(index) ? 255 : 70],
      getSize: narrow ? 11 : 13,
      getTextAnchor: "start",
      getAlignmentBaseline: "center",
      getPixelOffset: [12, 0],
      characterSet: LABEL_CHARS,
      fontFamily: "ui-monospace, Menlo, monospace",
      fontWeight: 700,
      outlineWidth: 3,
      outlineColor: [...GROUND, 255],
      fontSettings: { sdf: true },
      parameters: SOLID,
      updateTriggers: { getColor: [focusIdx] },
    }),
  ];

  const getTooltip = ({ object }: PickingInfo<Pin>) =>
    object && !touch
      ? {
          html: `<div class="globe-card">${object.cover ? `<img src="${escape(object.cover)}" alt="" />` : ""}<b>${escape(object.city)}</b><span>${escape(object.when)}</span></div>`,
          style: { background: "transparent", padding: "0", border: "0" },
        }
      : null;

  const f = focused ? pins[focusIdx] : null;
  const caption = f
    ? `${f.city} · ${f.when} · ${[pins[focusIdx - 1]?.city, f.city, pins[focusIdx + 1]?.city ?? (next ? `${next.city}?` : undefined)].filter(Boolean).join(" → ")}`
    : `${pins.length} cities · ${pins[0]?.when ?? ""} to now${next ? ` · next: ${next.city}?` : ""}`;
  const size = pane.w ? globeDiameter(pane.w, pane.h, view) : 0;

  return (
    <div>
      <div id="globe" ref={wrapRef} className="globe relative h-[380px] md:h-[560px] w-full overflow-hidden border border-border scroll-mt-24" role="img" aria-label={`Globe: ${caption}`}>
        {/* Atmosphere: a yellow rim glow behind the earth, then a sunlit
            corner and a shaded limb over it, so it reads round, not flat. */}
        {size > 0 && <i className="globe-halo" style={{ width: size, height: size, boxShadow: `0 0 ${Math.round(size * 0.09)}px ${Math.round(size * 0.012)}px rgba(253, 225, 2, 0.16)` }} />}
        <DeckGL
          views={new GlobeView({ resolution: 10 })}
          viewState={view}
          onLoad={() => {
            if (!dive.current) return;
            dive.current.loaded = true;
            arm();
          }}
          onViewStateChange={({ viewState: v, interactionState }) => {
            if (interactionState.isDragging || interactionState.isZooming) {
              touched.current = true;
              dive.current = null;
              setGlobeFocus(null);
            }
            setView(v as View);
          }}
          controller={touch ? false : { scrollZoom: false, doubleClickZoom: false }}
          layers={layers}
          useDevicePixels={1.5}
          onClick={(info: PickingInfo<Pin>) => info.object && router.push(info.object.href)}
          getTooltip={getTooltip}
          getCursor={({ isHovering, isDragging }) => (isDragging ? "grabbing" : isHovering ? "pointer" : "grab")}
        />
        {size > 0 && (
          <i
            className="globe-shade"
            style={{ width: size, height: size, boxShadow: `inset ${-size * 0.07}px ${-size * 0.1}px ${size * 0.22}px rgba(0, 0, 0, 0.5)` }}
          />
        )}
        <p className="globe-caption label" aria-live="polite">{caption}</p>
      </div>

      {/* The cities as chips: hover or tap one to fly the globe there. */}
      <ul className="mt-3 flex flex-wrap gap-2" onMouseLeave={() => !touch && setGlobeFocus(null)}>
        {pins.map((p, i) => (
          <li key={p.city}>
            <button
              type="button"
              aria-pressed={focusIdx === i}
              onMouseEnter={() => !touch && setGlobeFocus(p.city)}
              onFocus={() => setGlobeFocus(p.city)}
              onClick={() => setGlobeFocus(focusIdx === i && touch ? null : p.city)}
              className={`label inline-flex items-center gap-2 min-h-11 px-3 border-2 transition-colors ${
                focusIdx === i ? "bg-yellow text-bg border-yellow" : "border-ink hover:bg-yellow hover:text-bg"
              }`}
            >
              <span className="tabular-nums opacity-70">{String(i + 1).padStart(2, "0")}</span>
              {p.city}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
