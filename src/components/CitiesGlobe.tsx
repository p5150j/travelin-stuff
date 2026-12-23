"use client";

import dynamic from "next/dynamic";
import type { GlobeProps } from "./GlobeScene";

/** deck.gl touches WebGL and window at import time, so the globe only ever loads in the browser. */
const GlobeScene = dynamic(() => import("./GlobeScene"), {
  ssr: false,
  // Same height as the globe plus its chips, so nothing jumps when it arrives.
  loading: () => <div className="h-[436px] md:h-[616px] w-full" />,
});

export default function CitiesGlobe(props: GlobeProps) {
  return <GlobeScene {...props} />;
}
