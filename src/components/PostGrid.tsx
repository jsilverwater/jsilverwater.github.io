import { categoryUrl } from "../lib/content/tags";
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
  if (!tags.length) return null;
  return (
    <ul className="tags">
      {tags.map((tag) => (
        <li key={tag}>
          <a href={categoryUrl(tag)}>#{tag}</a>
        </li>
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
