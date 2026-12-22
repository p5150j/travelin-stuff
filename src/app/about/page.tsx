import type { Metadata } from "next";
import Link from "next/link";
import FadeUp from "@/components/FadeUp";
import PageHeader from "@/components/PageHeader";
import Section from "@/components/Section";

export const metadata: Metadata = {
  title: "About",
  description:
    "Fourteen years shipping software, three exits, and years of living in the places most people only visit. Who's behind this blog and why it exists.",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", images: ["/opengraph-image"] },
};

const underline = "label inline-block border-b-2 border-b-ink pb-0.5 hover:bg-yellow hover:text-bg transition-colors";

export default function AboutPage() {
  const now = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/Denver" });

  return (
    <>
      <PageHeader
        eyebrow="The story"
        title="About"
        subtitle="I'm Patrick. By day I build and lead the engineering teams that ship AI. The rest of the time I live in the places most people only visit."
      />

      <Section n="01" label="The Operator">
        <FadeUp className="prose md:text-[1.1875rem]">
          <p>
            Fourteen years shipping software. Three exits. Teams from two to
            80+, products from $0 to $50M ARR. I&apos;ve been the CTO, the VP
            of Engineering, the technical product guy — usually the one
            architecting strategy on Monday and pushing production code on
            Friday. These days that means CTO at Engage Mobilize, moving
            oilfield operations onto an AI-native platform with agents doing
            real work inside the product.
          </p>
          <p>
            I mentor early-stage AI companies at Techstars — All-Star, three
            years running. Give First isn&apos;t a slogan; it&apos;s how the
            whole thing works.
          </p>
          <p>
            The job is the engine. It funds the route, and it&apos;s why every
            post on this blog cares about upload speed.
          </p>
        </FadeUp>
      </Section>

      <Section n="02" label="The Route">
        <FadeUp className="prose md:text-[1.1875rem]">
          <p>
            Six countries and counting. Not two-week tourist passes — months
            at a time, working US hours, with a Starlink in the luggage.
            I&apos;ve flown across the planet to hand over a company we&apos;d
            just sold. I&apos;ve landed somewhere planning a three-day
            decompression stop and found the best city I&apos;ve ever been to.
            A box jellyfish wrapped itself around my leg within hours of
            stepping onto one island, and I stayed anyway.
          </p>
          <p>
            Where, exactly? That&apos;s what the rest of this site is for. I
            research places like an engineer — cost of living, internet,
            hospitals, visas — then I commit. The underrated spot, not the
            influencer hotspot.
          </p>
        </FadeUp>
      </Section>

      <Section n="03" label="The Other Resume">
        <FadeUp className="prose md:text-[1.1875rem]">
          <p>
            The defining fact of my adult life isn&apos;t on the resume: I
            raised my kids as a full-time single parent for twenty years. Both
            launched now — one in college, one married with a kid of her own,
            which makes me a grandfather. A word I&apos;m still getting used to
            typing.
          </p>
          <p>
            The empty nest is real. This blog is partly what I&apos;m doing
            about it: the chapter where I was needed at home every day is
            closed, and I&apos;m out here working out — in real time — what the
            next twenty years are for.
          </p>
        </FadeUp>
      </Section>

      <Section n="04" label="Why This Exists">
        <FadeUp className="prose md:text-[1.1875rem]">
          <p>
            This is not a highlight reel. I write the version I wished existed
            when I was running the numbers on a place: what it actually costs,
            what&apos;s overrated, where the friction is, who it&apos;s for and
            who it&apos;s not. Real prices. Real internet speeds. The
            jellyfish.
          </p>
          <p>
            If a city is worse than the famous one next door, I&apos;ll say so.
            If it&apos;s better, I&apos;ll tell you before the crowds get
            there. Useful to the next person who actually wants to go — not
            just scroll.
          </p>
        </FadeUp>
      </Section>

      <Section n="05" label="Now">
        <FadeUp className="max-w-2xl">
          <ul className="text-[0.9375rem] md:text-[1.0625rem] leading-snug">
            <li className="label border-t border-ink pt-2 pb-2 flex justify-between">
              <span>Now</span>
              <span>{now}</span>
            </li>
            <li className="border-b border-border py-2.5">
              CTO at Engage Mobilize, moving oilfield operations onto an AI-native platform. Remote, like always.
            </li>
            <li className="border-b border-border py-2.5">
              Writing from an island that gets more rain than my Starlink would prefer. Teaching free coding and AI
              classes while I&apos;m here.
            </li>
            <li className="border-b border-border py-2.5 font-semibold">Next stop: already booked. Watch the route.</li>
          </ul>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            <Link href="/blog" className={underline}>Read the field reports →</Link>
            <a href="https://arus.io" target="_blank" rel="noopener noreferrer" className={underline}>
              The work side: arus.io →
            </a>
          </div>
        </FadeUp>
      </Section>
    </>
  );
}
