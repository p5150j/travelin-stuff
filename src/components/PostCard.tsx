import Link from "next/link";
import Image from "next/image";
import { Post } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

interface Props {
  post: Post;
}

/**
 * Photo over a mono meta line and a black-weight title, like an arus Writing
 * row with a picture on top. Hard edges and no scrim: the photo is a document,
 * the rule under it closes it off.
 */
export default function PostCard({ post }: Props) {
  return (
    // Root stays <article> — AnimatedPostGrid queries for it to build the
    // scroll stagger. Changing this tag silently kills the animation.
    <article className="group relative border-t border-ink pt-3">
      <Link href={`/blog/${post.slug}`} className="absolute inset-0 z-10" aria-label={post.title} />

      <p className="label flex justify-between gap-4 mb-3">
        <span>{post.city}</span>
        {post.publishedAt && <time>{formatDate(post.publishedAt)}</time>}
      </p>

      <div className="relative overflow-hidden bg-raised aspect-[4/3]">
        {post.coverImage && (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(min-width: 768px) 28vw, 100vw"
            className="grade object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        )}
      </div>

      <h2 className="font-black text-[1.625rem] md:text-[1.75rem] leading-[1.05] tracking-[-0.025em] mt-4">
        <span className="box-decoration-clone group-hover:bg-yellow group-hover:text-bg transition-colors">
          {post.title}
        </span>
      </h2>
      <p className="mt-2 text-[0.9375rem] text-muted leading-snug line-clamp-2">{post.excerpt}</p>
    </article>
  );
}
