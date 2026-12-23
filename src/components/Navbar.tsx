"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { frame } from "./Section";

/**
 * The arus.io header, colours flipped: 2px rule on top, hairline below, one
 * line of mono labels at every width. Four short links need 380px, so under
 * 400px the name shortens to W&W instead of opening a drawer; the tagline and
 * the arus.io link only appear once there's room for them.
 */
export default function Navbar() {
  const pathname = usePathname();

  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={`hover:underline underline-offset-4 ${pathname?.startsWith(href) ? "underline" : ""}`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 bg-bg text-ink border-t-2 border-ink border-b border-ink">
      <div className={`${frame} py-3 flex items-baseline gap-x-8 whitespace-nowrap label`}>
        <Link href="/" className="hover:underline underline-offset-4" aria-label="Wandering & Working">
          <span className="max-[399px]:hidden">Wandering &amp; Working</span>
          <span className="min-[400px]:hidden">W&amp;W</span>
        </Link>
        <span className="hidden lg:block">A life in motion · remote, like always</span>
        <a
          href="https://arus.io"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden xl:block hover:underline underline-offset-4"
        >
          arus.io ↗
        </a>
        <nav className="ml-auto flex gap-3 md:gap-4">
          {link("/blog", "Posts")}
          {link("/cities", "Cities")}
          {link("/gear", "Gear")}
          {link("/about", "About")}
        </nav>
      </div>
    </header>
  );
}
