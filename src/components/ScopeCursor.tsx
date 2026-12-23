"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const TARGETS = "a, button, [role='button'], summary, label[for]";

/**
 * Replaces the mouse pointer with a sniper-scope reticle. It tightens and
 * rotates when it's over something clickable, kicks on click, and carries a
 * mono coordinate readout.
 *
 * Mouse and trackpad only (`pointer: fine`): touch devices never see it. It's
 * off in /admin, where the editor needs a real text caret. Positioned with
 * transforms written straight to the DOM in rAF, never React state, so moving
 * the mouse doesn't re-render anything.
 */
export default function ScopeCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const off = pathname?.startsWith("/admin");

  useEffect(() => {
    const el = ref.current;
    if (off || !el || !window.matchMedia("(pointer: fine)").matches) return;

    const root = document.documentElement;
    root.classList.add("scope-cursor");

    let x = -100;
    let y = -100;
    let frame = 0;
    const draw = () => {
      frame = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (readout.current) {
        readout.current.textContent = `X${String(Math.round(x)).padStart(4, "0")} Y${String(Math.round(y)).padStart(4, "0")}`;
      }
    };

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.dataset.visible = "true";
      el.dataset.lock = String(!!(e.target as Element | null)?.closest?.(TARGETS));
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const leave = () => (el.dataset.visible = "false");
    const down = () => (el.dataset.fire = "true");
    const up = () => (el.dataset.fire = "false");

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      root.classList.remove("scope-cursor");
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [off]);

  if (off) return null;

  return (
    <div ref={ref} className="scope" data-visible="false" aria-hidden>
      <svg viewBox="-40 -40 80 80" className="scope-reticle">
        {/* Each mark is drawn twice: a thick ground-coloured halo, then the
            yellow line, so it reads on photos and on the yellow band alike. */}
        {["halo", "line"].map((k) => (
          <g key={k} className={`scope-${k}`}>
            <circle r="22" />
            <path d="M0 -34V-10M0 10V34M-34 0H-10M10 0H34" />
            <path className="scope-ticks" d="M-22 -14v-8h8M22 -14v-8h-8M-22 14v8h8M22 14v8h-8" />
          </g>
        ))}
        <circle r="1.6" className="scope-dot" />
      </svg>
      <span ref={readout} className="scope-readout" />
    </div>
  );
}
