import { PostLink } from "./PostLink";
import type { Post } from "../lib/content/posts";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function PostDate({ date }: { date: string }) {
  return (
    <time dateTime={date} lang="en">
      {dateFormat.format(new Date(date))}
    </time>
  );
}

export function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="tags" lang="en">
      {tags.map((tag) => (
        <li key={tag}>#{tag}</li>
      ))}
    </ul>
  );
}

export function PostGrid({ items }: { items: Post[] }) {
  if (!items.length) return <p>No posts yet.</p>;
  return (
    <div className="post-grid">
      {items.map((post) => (
        <article className="post-card" key={post.slug} lang={post.lang}>
          <div
            aria-hidden="true"
            className="thumbnail"
            style={
              post.thumbnail
                ? { backgroundImage: `url("${post.thumbnail}")` }
                : undefined
            }
          />
          <PostDate date={post.date} />
          <h2>
            <PostLink slug={post.slug}>{post.title}</PostLink>
          </h2>
          <p>{post.description}</p>
          <Tags tags={post.tags} />
        </article>
      ))}
    </div>
  );
}
