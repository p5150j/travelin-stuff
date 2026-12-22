"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { frame } from "./Section";

/**
 * The arus.io header, colours flipped: 2px rule on top, hairline below, one
 * line of mono labels at every width. Three short links fit a 390px phone, so
 * there's no drawer; the tagline and the arus.io link only appear once there's
 * room for them.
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
        <Link href="/" className="hover:underline underline-offset-4">Wandering &amp; Working</Link>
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
          {link("/about", "About")}
        </nav>
      </div>
    </header>
  );
}
