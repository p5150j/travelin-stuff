import type { ReactNode } from "react";

interface Props {
  id?: string;
  /** Two-digit serial, e.g. "01". */
  n: string;
  label: string;
  children: ReactNode;
  /** Flip the flip: yellow ground, ink type — a piece of arus.io dropped into the page. */
  inverted?: boolean;
}

/** The page frame every section shares — same width and gutters as arus.io. */
export const frame = "mx-auto max-w-[100rem] px-5 md:px-10";

/**
 * The arus.io poster section, colours flipped: a 2px rule, a big serial number
 * and mono label in the left two columns, content in the remaining ten. Stacks
 * on mobile.
 */
export default function Section({ id, n, label, children, inverted = false }: Props) {
  return (
    <section
      id={id}
      className={`border-t-2 ${inverted ? "bg-yellow text-bg border-bg [&_.label]:text-bg [&_.meta]:text-bg/75" : "border-ink"}`}
    >
      <div className={`${frame} pt-5 pb-14 md:pt-6 md:pb-20 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-6`}>
        <div className="md:col-span-2 flex md:block items-baseline gap-4">
          <span className="block font-black text-5xl md:text-6xl leading-[0.9] tracking-[-0.04em]">{n}</span>
          <span className="label block md:mt-3">{label}</span>
        </div>
        <div className="md:col-span-10">{children}</div>
      </div>
    </section>
  );
}
