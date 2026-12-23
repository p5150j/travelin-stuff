import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCities } from "@/lib/posts";
import { citySlug, formatDateRange } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import FadeUp from "@/components/FadeUp";
import Section from "@/components/Section";
import TransitMap, { type Stop } from "@/components/TransitMap";
import { NEXT_STOP } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Cities",
  description: "Every city I've lived and worked from, in the order I lived them.",
  alternates: { canonical: "/cities" },
  openGraph: { url: "/cities", images: ["/opengraph-image"] },
};

export default async function CitiesPage() {
  const cities = await getCities().catch(() => []);
  // One station per city, at its first post, oldest first. Dates go over as
  // strings: Firestore Timestamps can't cross into a client component.
  const stops: Stop[] = cities.map((c) => ({
    city: c.city,
    country: c.country,
    when: c.firstAt ? c.firstAt.toDate().toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) : "",
    href: `/cities/${encodeURIComponent(citySlug(c.city))}`,
  }));

  return (
    <>
      <PageHeader
        eyebrow="The route"
        title="Cities"
        subtitle={cities.length > 0 ? `${cities.length} cities, in the order I lived them.` : undefined}
      />

      {stops.length > 0 && (
        <Section n="01" label="The line">
          <TransitMap stops={stops} next={NEXT_STOP} />
        </Section>
      )}

      <Section n="02" label="Stops">
        {cities.length === 0 ? (
          <p className="text-xl">No cities yet.</p>
        ) : (
          <ol>
            {cities.map((entry, i) => (
              <li key={entry.city}>
                <FadeUp>
                  {/* Stop number, photo, then the place — oldest first, so the
                      sort order IS the narrative. */}
                  <Link
                    href={`/cities/${encodeURIComponent(citySlug(entry.city))}`}
                    className={`group grid grid-cols-1 md:grid-cols-10 gap-x-6 gap-y-4 py-8 ${i > 0 ? "border-t border-ink" : "pt-0"}`}
                  >
                    <span className="md:col-span-1 font-mono text-[13px] tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="md:col-span-5 relative overflow-hidden bg-raised aspect-[16/10]">
                      {entry.coverImage && (
                        <Image
                          src={entry.coverImage}
                          alt={entry.city}
                          fill
                          sizes="(min-width: 768px) 45vw, 100vw"
                          className="grade object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="md:col-span-4 md:self-end">
                      <p className="label border-t border-ink pt-2 mb-3">{entry.country}</p>
                      <h2 className="font-black text-[2.5rem] md:text-[3.25rem] leading-[0.95] tracking-[-0.035em]">
                        <span className="box-decoration-clone group-hover:bg-yellow group-hover:text-bg transition-colors">
                          {entry.city}
                        </span>
                      </h2>
                      <p className="font-mono text-[13px] mt-3">
                        {formatDateRange(entry.firstAt, entry.lastAt)} · {entry.count} {entry.count === 1 ? "post" : "posts"}
                      </p>
                    </div>
                  </Link>
                </FadeUp>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </>
  );
}
