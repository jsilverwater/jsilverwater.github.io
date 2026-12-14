import "katex/dist/katex.min.css";
import "./article.css";
import { renderArticle } from "../../../lib/markdown/render";
import { Diagrams } from "../../../components/Diagrams";
import { PostLink } from "../../../components/PostLink";
import { notFound } from "next/navigation";
import { getPosts } from "../../../lib/content/posts";
import { PostDate, Tags } from "../../../components/PostGrid";

export function generateStaticParams() {
  const paths = getPosts().map(({ slug }) => ({ slug }));
  // Static export requires a path. This invalid slug reaches notFound().
  return paths.length ? paths : [{ slug: "_empty" }];
}

type Props = { params: Promise<{ slug: string }> };

async function findPost(params: Props["params"], posts = getPosts()) {
  const { slug } = await params;
  // Static export can pass the encoded path segment to the page.
  return (
    posts.find(
      (post) => post.slug === slug || encodeURIComponent(post.slug) === slug,
    ) ?? notFound()
  );
}

export async function generateMetadata({ params }: Props) {
  const { title, description } = await findPost(params);
  return { title, description };
}

export default async function PostPage({ params }: Props) {
  const posts = getPosts();
  const post = await findPost(params, posts);
  const index = posts.indexOf(post);
  const older = posts[index + 1];
  const newer = posts[index - 1];
  return (
    <main className="frame reading">
      <article lang={post.lang}>
        <h1>{post.title}</h1>
        <div className="byline">
          <PostDate date={post.date} />
          <Tags tags={post.tags} />
        </div>
        <div className="prose" data-pagefind-body>
          {await renderArticle(post)}
        </div>
        {post.content.includes("mermaid") && <Diagrams />}
      </article>
      <nav aria-label="Adjacent posts" className="adjacent">
        {older && (
          <PostLink slug={older.slug}>
            ← Previous<span lang={older.lang}>{older.title}</span>
          </PostLink>
        )}
        {newer && (
          <PostLink className="next" slug={newer.slug}>
            Next →<span lang={newer.lang}>{newer.title}</span>
          </PostLink>
        )}
      </nav>
    </main>
  );
}
