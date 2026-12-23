"use client";

import { setGlobeFocus } from "@/lib/globe-focus";

/** From a stop in the list: scroll up to the globe and fly it to that city. */
export default function ShowOnGlobe({ city }: { city: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        setGlobeFocus(city);
        document.getElementById("globe")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
      className="label inline-flex items-center min-h-11 border-b-2 border-b-ink hover:bg-yellow hover:text-bg transition-colors"
    >
      Show on the globe ↑
    </button>
  );
}
