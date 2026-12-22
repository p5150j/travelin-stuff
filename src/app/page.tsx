import Link from "next/link";
import Image from "next/image";
import { getAllPosts, getCities } from "@/lib/posts";
import { citySlug, formatDateRange } from "@/lib/utils";
import PostCard from "@/components/PostCard";
import AnimatedPostGrid from "@/components/AnimatedPostGrid";
import FadeUp from "@/components/FadeUp";
import Section, { frame } from "@/components/Section";

export const revalidate = 60;

const underline = "border-b-2 border-ink hover:bg-yellow hover:text-bg transition-colors";

export default async function HomePage() {
  const [posts, cities] = await Promise.all([
    getAllPosts(true).catch(() => []),
    getCities().catch(() => []),
  ]);

  const latest = posts[0];
  const countries = new Set(cities.map((c) => c.country).filter(Boolean)).size;
  const start = cities[0]?.firstAt?.toDate();
  const months = start
    ? Math.max(1, (new Date().getFullYear() - start.getFullYear()) * 12 + new Date().getMonth() - start.getMonth())
    : 0;
  const now = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/Denver" });

  const stats = [
    { value: posts.length, label: "Field reports" },
    { value: cities.length, label: "Cities lived in" },
    { value: countries, label: "Countries" },
    { value: months, label: "Months on the road" },
  ];

  return (
    <>
      {/* Hero — the arus.io poster: name-sized title left, "Now" list right. */}
      <section className={`${frame} pt-10 md:pt-16 pb-14 md:pb-20 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-10`}>
        <h1 className="md:col-span-8 font-black text-[clamp(52px,16vw,96px)] md:text-[clamp(96px,11vw,190px)] leading-[0.86] tracking-[-0.045em] self-end">
          Wandering
          <br />
          &amp; Wor<span className="inline-block origin-bottom-left rotate-[8deg] translate-y-[0.01em]">k</span>ing
        </h1>

        <ul className="md:col-span-4 text-[15px] leading-snug self-end">
          <li className="label border-t border-ink pt-2 pb-2 flex justify-between">
            <span>Now</span>
            <span>{now}</span>
          </li>
          {latest && (
            <li className="border-b border-ink/40 py-1.5">
              Latest dispatch: {latest.city}
              {latest.country ? `, ${latest.country}` : ""}.
            </li>
          )}
          <li className="border-b border-ink/40 py-1.5">
            {posts.length} field reports from {cities.length} cities in {countries} countries.
          </li>
          <li className="border-b border-ink/40 py-1.5">Working US hours with a Starlink in the luggage.</li>
          <li className="border-b border-ink/40 py-1.5 font-semibold">Next stop: already booked.</li>
        </ul>

        <div className="md:col-span-12 grid md:grid-cols-12 gap-x-6 gap-y-6 border-t-2 border-ink pt-6 md:pt-8">
          <p className="md:col-[3/span_6] lg:col-[3/span_5] text-2xl md:text-[clamp(26px,2.3vw,34px)] leading-[1.15] tracking-[-0.02em]">
            <strong className="font-bold">Deep-dives into every city I&apos;ve called home.</strong>{" "}
            What it actually feels like to live and work there, not just visit.
          </p>
          <div className="md:col-span-4 md:col-start-9 flex flex-col gap-6">
            <p className="text-lg md:text-[19px] leading-snug tracking-[-0.01em]">
              Not a highlight reel. Real prices. Real internet speeds. Lows alongside the highs.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-lg font-semibold">
              <Link href="/blog" className={underline}>Read the posts</Link>
              <Link href="/cities" className={underline}>The route</Link>
              <a href="https://arus.io" target="_blank" rel="noopener noreferrer" className={underline}>arus.io</a>
            </div>
          </div>
        </div>
      </section>

      {/* 01 Latest */}
      {posts.length > 0 ? (
        <Section n="01" label="Latest">
          <AnimatedPostGrid>
            <div className="grid md:grid-cols-3 gap-x-6 gap-y-12">
              {posts.slice(0, 3).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </AnimatedPostGrid>
          <div className="mt-10">
            <Link href="/blog" className={`text-lg font-semibold ${underline}`}>All posts →</Link>
          </div>
        </Section>
      ) : (
        <Section n="01" label="Latest">
          <p className="text-xl">Posts coming soon — the journey is getting documented.</p>
        </Section>
      )}

      {/* 02 The route — every stop, oldest first, as arus-style rows. */}
      {cities.length > 0 && (
        <Section n="02" label="The route">
          <ol>
            {cities.map((c, i) => (
              <li key={c.city}>
                <Link
                  href={`/cities/${encodeURIComponent(citySlug(c.city))}`}
                  className={`group grid grid-cols-[auto_1fr] md:grid-cols-10 gap-x-4 md:gap-x-6 gap-y-1 items-center py-4 ${i > 0 ? "border-t border-ink" : "pt-0"}`}
                >
                  <span className="font-mono text-[13px] tabular-nums md:col-span-1 self-start md:self-center pt-1 md:pt-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="md:col-span-5 flex items-center gap-4">
                    {c.coverImage && (
                      <span className="relative hidden sm:block w-16 h-12 shrink-0 overflow-hidden bg-raised">
                        <Image src={c.coverImage} alt="" fill sizes="64px" className="grade object-cover" />
                      </span>
                    )}
                    <span className="font-black text-2xl md:text-[34px] leading-[1.02] tracking-[-0.03em]">
                      <span className="box-decoration-clone group-hover:bg-yellow group-hover:text-bg transition-colors">{c.city}</span>
                    </span>
                  </span>
                  <span className="col-start-2 md:col-start-auto md:col-span-2 font-mono text-[13px]">{c.country}</span>
                  <span className="col-start-2 md:col-start-auto md:col-span-2 font-mono text-[13px] md:text-right">
                    {formatDateRange(c.firstAt, c.lastAt)} · {c.count} {c.count === 1 ? "post" : "posts"}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* 03 By the numbers — the one inverted band: arus.io's own colours. */}
      {posts.length > 0 && (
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
      )}

      {/* 04 About */}
      <Section n="04" label="About">
        <FadeUp className="md:columns-2 gap-x-6 text-xl md:text-[21px] leading-snug tracking-[-0.01em] [&>p]:mb-5 [&>p]:break-inside-avoid">
          <p>
            I&apos;m Patrick. By day I build and lead the engineering teams that ship AI. The rest of the
            time I live in the places most people only visit — months at a time, working US hours.
          </p>
          <p>
            I research a place like an engineer — cost of living, internet, hospitals, visas — then I
            commit. The underrated spot, not the influencer hotspot.
          </p>
          <p className="flex flex-wrap gap-x-6 gap-y-2 text-lg font-semibold">
            <Link href="/about" className={underline}>The whole story</Link>
            <a href="https://arus.io" target="_blank" rel="noopener noreferrer" className={underline}>The work side: arus.io</a>
          </p>
        </FadeUp>
      </Section>
    </>
  );
}
