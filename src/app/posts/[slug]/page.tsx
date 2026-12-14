import { PostLink } from "../../../components/PostLink";
import { notFound } from "next/navigation";
import { posts } from "../../../lib/prototype";
import { PostDate, Tags } from "../../../components/PostGrid";

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function findPost(params: Props["params"]) {
  const { slug } = await params;
  return posts.find((post) => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { title, description } = await findPost(params);
  return { title, description };
}

export default async function PostPage({ params }: Props) {
  const post = await findPost(params);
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
        {post.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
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
