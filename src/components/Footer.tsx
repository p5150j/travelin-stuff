import Link from "next/link";
import { frame } from "./Section";
import Raptor from "./Raptor";

/**
 * The arus.io footer, colours flipped: one line of mono labels under a 2px
 * rule. The way back into the content lives on the homepage route list now,
 * so the footer no longer reads Firestore on every render.
 */
export default function Footer() {
  return (
    <footer className="border-t-2 border-ink">
      <Raptor />
      <div className={`${frame} pt-3 pb-10 flex flex-wrap justify-between gap-x-6 gap-y-2 label`}>
        <span>&copy; {new Date().getFullYear()} Patrick Ortell · a life in motion</span>
        <div className="flex gap-4">
          <Link href="/blog" className="hover:underline underline-offset-4">posts</Link>
          <Link href="/cities" className="hover:underline underline-offset-4">cities</Link>
          <Link href="/gear" className="hover:underline underline-offset-4">gear</Link>
          <Link href="/about" className="hover:underline underline-offset-4">about</Link>
          <a href="https://arus.io" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">arus.io</a>
        </div>
      </div>
    </footer>
  );
}
