import FadeUp from "./FadeUp";
import { frame } from "./Section";

interface Props {
  /** Mono label over the right column. Omitted when there's nothing to say. */
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

/**
 * The arus.io page hero, colours flipped: the title at poster size with its
 * last letter knocked 8deg (arus's "Patric[k]", "Writin[g]"), and the eyebrow
 * and subtitle in the right four columns, bottom-aligned with it.
 */
export default function PageHeader({ eyebrow, title, subtitle }: Props) {
  const head = title.slice(0, -1);
  const last = title.slice(-1);

  return (
    <FadeUp className={`${frame} pt-10 md:pt-16 pb-10 md:pb-14 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-6 items-end`}>
      <h1 className="md:col-span-8 font-black text-[clamp(52px,15vw,96px)] md:text-[clamp(88px,10vw,180px)] leading-[0.86] tracking-[-0.045em] break-words">
        {head}
        <span className="inline-block origin-bottom-left rotate-[8deg]">{last}</span>
      </h1>
      {(eyebrow || subtitle) && (
        <div className="md:col-span-4">
          {eyebrow && <p className="label border-t border-ink pt-2 mb-3">{eyebrow}</p>}
          {subtitle && <p className="text-xl leading-snug tracking-[-0.01em]">{subtitle}</p>}
        </div>
      )}
    </FadeUp>
  );
}
