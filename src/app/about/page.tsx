import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllPosts } from "@/lib/posts";
import FadeUp from "@/components/FadeUp";
import PageHeader from "@/components/PageHeader";
import Section, { frame } from "@/components/Section";

export const revalidate = 60;

/** Whole years since a start date, so the copy never goes stale. Matches arus.io's yearsSince. */
function yearsSince(year: number, month = 1) {
  const d = new Date();
  return d.getFullYear() - year - (d.getMonth() + 1 < month ? 1 : 0);
}

const yearsShipping = yearsSince(2012);

/** Not on the route yet, so it can't come from a post. Update when it's booked. */
const NEXT_STOP = { city: "Nairobi", country: "Kenya", note: "Probably. Watch this space." };

export const metadata: Metadata = {
  title: "About",
  description: `${yearsShipping} years shipping software, three exits, and months at a time in the places most people only visit. Who's behind this blog and why it exists.`,
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", images: ["/opengraph-image"] },
};

const underline = "label inline-block border-b-2 border-b-ink pb-0.5 hover:bg-yellow hover:text-bg transition-colors";

const houseRules = [
  ["Real prices.", "What it actually cost, in dollars, not a range from a listicle."],
  ["Real internet speeds.", "I'm working from there, so it gets tested properly."],
  ["Worse is worse.", "If a city loses to the famous one next door, I'll say so."],
  ["Better is better.", "If it wins, you'll hear it before the crowds do."],
  ["The lows go in.", "Right next to the highs. Including the jellyfish."],
  ["Written for whoever goes next.", "Useful to the person who actually books the flight, not just scrolls."],
];

export default async function AboutPage() {
  const posts = await getAllPosts(true).catch(() => []);
  // One stop per city, oldest first: the route in the order it happened.
  const route = [...posts].reverse().filter((p, i, all) => all.findIndex((q) => q.city === p.city) === i);
  const countries = new Set(route.map((p) => p.country).filter(Boolean)).size;
  const latest = posts[0];
  const now = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/Denver" });

  const stats = [
    { value: yearsShipping, label: "Years shipping software" },
    { value: 3, label: "Exits" },
    { value: countries, label: "Countries lived in" },
    { value: 20, label: "Years as a single dad" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="The story"
        title="About"
        subtitle="I'm Patrick. I build and lead the engineering teams that ship AI. The rest of the time I live in the places most people only visit."
      />

      {/* Contact sheet: one cover per stop, in route order. */}
      {route.length > 0 && (
        <div className={`${frame} pb-10 md:pb-14`}>
          <div className="grid grid-cols-4 md:grid-flow-col md:auto-cols-fr gap-2 md:gap-3">
            {route.map((p, i) => (
              <Link
                key={p.id}
                href={`/blog/${p.slug}`}
                className={`group relative aspect-[3/4] overflow-hidden bg-raised ${i >= 4 ? "hidden md:block" : ""}`}
              >
                {p.coverImage && (
                  <Image
                    src={p.coverImage}
                    alt={`${p.city}, ${p.country}`}
                    fill
                    sizes="(min-width: 768px) 14vw, 25vw"
                    className="grade object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <span className="label absolute left-2 bottom-2 bg-bg px-1.5 py-0.5">{p.city}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <Section n="01" label="The Operator">
        <FadeUp className="prose md:text-[1.1875rem]">
          <p>
            {yearsShipping} years shipping software. Three exits. Teams from two to 80+, products from $0 to
            $50M ARR. CTO, VP of Engineering, technical product guy: usually the one drawing the architecture
            on Monday and pushing production code on Friday.
          </p>
          <p>
            Right now that&apos;s CTO at Engage Mobilize, moving oilfield operations onto TRACE, an AI-native
            platform with agents doing real work inside the product. On the side I mentor AI founders as a
            Techstars All-Star.
          </p>
          <p>The job is the engine. It funds the route, and it&apos;s why every post here cares about upload speed.</p>
        </FadeUp>
      </Section>

      <Section n="02" label="The Route">
        <FadeUp>
          <p className="prose md:text-[1.1875rem] mb-10">
            Months at a time, not two-week passes. Working US hours with a Starlink in the luggage. I research a
            place like an engineer (cost of living, internet, hospitals, visas), then I commit. The underrated
            spot, not the influencer hotspot.
          </p>
          <ol>
            {route.map((p, i) => (
              <li key={p.id}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="group grid grid-cols-[auto_1fr] md:grid-cols-10 gap-x-4 md:gap-x-6 gap-y-1 items-baseline py-4 border-t border-ink"
                >
                  <span className="font-mono text-[13px] tabular-nums md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                  <span className="md:col-span-3 font-black text-2xl md:text-[34px] leading-[1.02] tracking-[-0.03em]">
                    <span className="box-decoration-clone group-hover:bg-yellow group-hover:text-bg transition-colors">{p.city}</span>
                  </span>
                  <span className="col-start-2 md:col-start-auto md:col-span-2 font-mono text-[13px]">{p.country}</span>
                  <span className="col-start-2 md:col-start-auto md:col-span-4 text-[15px] leading-snug">{p.title}</span>
                </Link>
              </li>
            ))}
            <li className="grid grid-cols-[auto_1fr] md:grid-cols-10 gap-x-4 md:gap-x-6 gap-y-1 items-baseline py-4 border-y-2 border-ink">
              <span className="label md:col-span-1">Next</span>
              <span className="md:col-span-3 font-black text-2xl md:text-[34px] leading-[1.02] tracking-[-0.03em] text-muted">
                {NEXT_STOP.city}?
              </span>
              <span className="col-start-2 md:col-start-auto md:col-span-2 font-mono text-[13px]">{NEXT_STOP.country}</span>
              <span className="col-start-2 md:col-start-auto md:col-span-4 text-[15px] leading-snug">{NEXT_STOP.note}</span>
            </li>
          </ol>
        </FadeUp>
      </Section>

      <Section n="03" label="By the numbers" inverted>
        <div className="grid grid-cols-2 md:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`pb-2 ${i % 2 === 1 ? "border-l border-bg pl-4" : ""} ${i % 4 !== 0 ? "md:border-l md:border-bg md:pl-5" : "md:border-l-0 md:pl-0"} ${i >= 2 ? "mt-6 md:mt-0" : ""}`}
            >
              <b className="block font-black text-[18vw] md:text-[7vw] leading-[0.9] tracking-[-0.045em] tabular-nums">{s.value}</b>
              <span className="label block mt-3">{s.label}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section n="04" label="The Other Resume">
        <FadeUp className="prose md:text-[1.1875rem]">
          <p>
            The defining fact of my adult life isn&apos;t on the resume: I raised my kids as a full-time single
            parent for twenty years. Both launched now. One in college, one married with a kid of her own, which
            makes me a grandfather. A word I&apos;m still getting used to typing.
          </p>
          <p>
            The empty nest is real. This blog is partly what I&apos;m doing about it. The chapter where I was
            needed at home every day is closed, and I&apos;m out here working out, in real time, what the next
            twenty years are for.
          </p>
        </FadeUp>
      </Section>

      <Section n="05" label="House Rules">
        <FadeUp className="grid md:grid-cols-10 gap-x-6 gap-y-12">
          <ol className="md:col-span-6">
            {houseRules.map(([rule, detail], i) => (
              <li key={rule} className="grid grid-cols-[2.5rem_1fr] py-3 border-t border-ink">
                <span className="font-mono text-[13px] tabular-nums pt-1">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-lg md:text-xl leading-snug tracking-[-0.01em]">
                  <strong className="font-bold">{rule}</strong> {detail}
                </p>
              </li>
            ))}
          </ol>

          <div className="md:col-span-4">
            <ul className="text-[0.9375rem] md:text-[1.0625rem] leading-snug">
              <li className="label border-t border-ink pt-2 pb-2 flex justify-between">
                <span>Now</span>
                <span>{now}</span>
              </li>
              <li className="border-b border-border py-2.5">CTO at Engage Mobilize / TRACE. Remote, like always.</li>
              {latest && (
                <li className="border-b border-border py-2.5">
                  Latest dispatch:{" "}
                  <Link href={`/blog/${latest.slug}`} className="underline underline-offset-2 hover:bg-yellow hover:text-bg">
                    {latest.city}
                  </Link>
                  .
                </li>
              )}
              <li className="border-b border-border py-2.5 font-semibold">Next stop: probably {NEXT_STOP.city}.</li>
            </ul>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
              <Link href="/blog" className={underline}>Read the field reports →</Link>
              <a href="https://arus.io" target="_blank" rel="noopener noreferrer" className={underline}>
                The work side: arus.io →
              </a>
            </div>
          </div>
        </FadeUp>
      </Section>
    </>
  );
}
