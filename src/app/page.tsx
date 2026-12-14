import { PostLink } from "../components/PostLink";
import { PostGrid } from "../components/PostGrid";
import { posts } from "../lib/prototype";
import { Orbit } from "../components/Orbit";
export default function Home() {
  return (
    <main className="frame">
      <div className="hero flex">
        <section>
          <div className="mb-7 h-1 w-12 bg-(--accent)" />
          <h1 className="font-semibold">Mathematics &amp; Computer Science</h1>
          <p className="mt-6 text-lg text-(--muted)">
            Notes on algebra, analysis, and algorithms.
          </p>
        </section>
        <Orbit />
      </div>
      <section className="collection">
        <div className="section-heading">
          <h2>Recent posts</h2>
          <PostLink>All posts →</PostLink>
        </div>
        <PostGrid items={posts.slice(0, 3)} />
      </section>
      <section className="collection projects">
        <h2>Projects</h2>
        <h3>Math &amp; CS</h3>
        <p>
          A personal academic blog built with Next.js and TypeScript. I use it
          to study web development and share mathematical ideas in Korean and
          English.
        </p>
      </section>
    </main>
  );
}
