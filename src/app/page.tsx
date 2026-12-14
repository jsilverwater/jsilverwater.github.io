import { existsSync } from "node:fs";
import { Hero } from "../components/Hero";
import { PostLink } from "../components/PostLink";
import { PostGrid } from "../components/PostGrid";
import { getPosts } from "../lib/content/posts";
import { Orbit } from "../components/Orbit";
export default function Home() {
  const posts = getPosts();
  const photo = existsSync("public/images/hero.jpg")
    ? "/images/hero.jpg"
    : undefined;
  return (
    <main>
      <Hero photo={photo}>
        <div>
          <div className="mb-7 h-1 w-12 bg-(--accent)" />
          <h1 className="font-semibold">Mathematics &amp; Computer Science</h1>
          <p className="mt-6 text-lg text-(--muted)">
            Notes on algebra, analysis, and algorithms.
          </p>
        </div>
        {!photo && <Orbit />}
      </Hero>
      <section className="frame collection">
        <div className="section-heading">
          <h2>Recent posts</h2>
          <PostLink>All posts →</PostLink>
        </div>
        <PostGrid items={posts.slice(0, 3)} />
      </section>
    </main>
  );
}
