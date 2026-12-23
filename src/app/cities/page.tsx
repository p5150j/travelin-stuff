import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllPosts, getCities } from "@/lib/posts";
import { geocodeCity } from "@/lib/geocode";
import { citySlug, formatDateRange } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import FadeUp from "@/components/FadeUp";
import Section from "@/components/Section";
import CitiesGlobe from "@/components/CitiesGlobe";
import ShowOnGlobe from "@/components/ShowOnGlobe";
import type { Pin } from "@/components/GlobeScene";
import { NEXT_STOP } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Cities",
  description: "Every city I've lived and worked from, in the order I lived them.",
  alternates: { canonical: "/cities" },
  openGraph: { url: "/cities", images: ["/opengraph-image"] },
};

export default async function CitiesPage() {
  const [cities, posts] = await Promise.all([getCities().catch(() => []), getAllPosts(true).catch(() => [])]);

  // One pin per city. It links to the post when there's only one, else to the
  // city page. Geocoded one at a time: Nominatim allows 1 req/s on a cold cache.
  const pins: Pin[] = [];
  for (const c of cities) {
    const point = await geocodeCity(c.city, c.country).catch(() => null);
    if (!point) continue;
    const own = posts.filter((p) => p.city === c.city);
    pins.push({
      city: c.city,
      when: c.firstAt ? c.firstAt.toDate().toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) : "",
      href: own.length === 1 ? `/blog/${own[0].slug}` : `/cities/${encodeURIComponent(citySlug(c.city))}`,
      cover: c.coverImage,
      ...point,
    });
  }
  const nextPoint = await geocodeCity(NEXT_STOP.city, NEXT_STOP.country).catch(() => null);

  return (
    <>
      <PageHeader
        eyebrow="The route"
        title="Cities"
        subtitle={cities.length > 0 ? `${cities.length} cities, in the order I lived them.` : undefined}
      />

      {pins.length > 0 && (
        <Section n="01" label="The globe">
          <CitiesGlobe pins={pins} next={nextPoint ? { city: NEXT_STOP.city, ...nextPoint } : null} />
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
                  {pins.some((p) => p.city === entry.city) && (
                    <div className="md:grid md:grid-cols-10 md:gap-x-6 -mt-4 pb-6">
                      <div className="md:col-start-7 md:col-span-4">
                        <ShowOnGlobe city={entry.city} />
                      </div>
                    </div>
                  )}
                </FadeUp>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </>
  );
}
