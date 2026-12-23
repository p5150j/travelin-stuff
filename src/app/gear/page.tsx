import type { Metadata } from "next";
import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import Section from "@/components/Section";
import FadeUp from "@/components/FadeUp";
import GearRig from "@/components/GearRig";
import { GEAR, GEAR_GROUPS } from "@/lib/gear";

export const metadata: Metadata = {
  title: "Gear",
  description: "Everything I carry to work US hours from anywhere: Starlink, power for brownouts, and the desk that folds into a bag.",
  alternates: { canonical: "/gear" },
  openGraph: { url: "/gear", images: ["/opengraph-image"] },
};

const legend = [
  { label: "Power", line: "border-t-[3px] border-ink" },
  { label: "Data", line: "border-t-2 border-dashed border-ink" },
  { label: "Screens, sound and input", line: "border-t border-ink" },
];

export default function GearPage() {
  return (
    <>
      <PageHeader
        eyebrow="The kit"
        title="Gear"
        subtitle="Everything I carry to work US hours from anywhere, including the stuff for when the power goes out. Links to all of it below. They're not affiliate links, this is just how I roll."
      />

      <Section n="01" label="The rig">
        <GearRig />
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 label">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span className={`inline-block w-8 ${l.line}`} aria-hidden />
              {l.label}
            </li>
          ))}
        </ul>
      </Section>

      {GEAR_GROUPS.map((group, gi) => (
        <Section key={group} n={String(gi + 2).padStart(2, "0")} label={group}>
          <ol>
            {GEAR.filter((g) => g.group === group).map((g, i) => (
              <li key={g.id} id={`gear-${g.id}`} className="scroll-mt-24 target:bg-surface">
                <FadeUp className={`grid grid-cols-[72px_1fr] md:grid-cols-10 gap-x-4 md:gap-x-6 gap-y-2 py-6 ${i > 0 ? "border-t border-ink" : "pt-0"}`}>
                  {/* Product shots: grayscale on white, public/gear/<id>.webp. */}
                  <div className="row-span-3 md:row-span-1 md:col-span-1 relative aspect-square self-start bg-white">
                    <Image src={`/gear/${g.id}.webp`} alt="" fill sizes="(min-width: 768px) 120px, 72px" className="object-contain" />
                  </div>
                  <div className="md:col-span-3">
                    <h3 className="font-black text-2xl md:text-[30px] leading-[1.02] tracking-[-0.03em]">{g.name}</h3>
                    {g.spec && <p className="font-mono text-[13px] mt-2">{g.spec}</p>}
                  </div>
                  {g.note ? <p className="col-start-2 md:col-start-auto md:col-span-4 text-lg leading-snug">{g.note}</p> : <span className="hidden md:block md:col-span-4" />}
                  {g.url && (
                    <div className="col-start-2 md:col-start-auto md:col-span-2 md:text-right">
                      <a
                        href={g.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="label inline-block border-b-2 border-b-ink pb-0.5 hover:bg-yellow hover:text-bg transition-colors"
                      >
                        {new URL(g.url).hostname.replace(/^www\./, "")} ↗
                      </a>
                    </div>
                  )}
                </FadeUp>
              </li>
            ))}
          </ol>
        </Section>
      ))}
    </>
  );
}
