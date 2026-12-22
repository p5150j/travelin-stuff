import type { Metadata } from "next";
import { getAllPosts } from "@/lib/posts";
import PageHeader from "@/components/PageHeader";
import ArchiveList from "@/components/ArchiveList";
import Section from "@/components/Section";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Posts",
  description: "Every post from two years of living and working remotely across the world.",
  alternates: { canonical: "/blog" },
  // Both fields needed: setting openGraph at all replaces the inherited object,
  // so omitting `images` drops the default card and omitting `url` inherits "/".
  openGraph: { url: "/blog", images: ["/opengraph-image"] },
  robots: { index: true, follow: true },
};

export default async function BlogPage() {
  const posts = await getAllPosts(true).catch(() => []);

  return (
    <>
      <PageHeader
        eyebrow="Archive"
        title="Posts"
        subtitle={`${posts.length} entries and counting, oldest first.`}
      />

      <Section n="01" label="By year">
        {posts.length === 0 ? (
          <p className="text-xl">No posts yet — check back soon.</p>
        ) : (
          // Dense rows want a shorter measure than the full ten columns.
          <div className="max-w-4xl">
            <ArchiveList posts={posts} />
          </div>
        )}
      </Section>
    </>
  );
}
