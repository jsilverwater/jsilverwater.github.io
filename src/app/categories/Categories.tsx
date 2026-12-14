"use client";

import { useSearchParams } from "next/navigation";
import type { Post } from "../../lib/content/posts";
import { PostGrid } from "../../components/PostGrid";
import { categoryUrl, matchesTag, tagIndex } from "../../lib/content/tags";

export function Categories({ posts }: { posts: Post[] }) {
  const params = useSearchParams();
  const selected = params.get("tag")?.trim().replace(/^#/, "") ?? "";
  const tags = tagIndex(posts);
  const items = selected
    ? posts.filter((post) => matchesTag(post.tags, selected))
    : [];
  return (
    <>
      <nav className="tag-index" aria-label="Categories">
        {tags.map(({ tag, count }) => (
          <a
            key={tag}
            href={categoryUrl(tag)}
            aria-current={
              selected.toLowerCase() === tag.toLowerCase() ? "page" : undefined
            }
          >
            #{tag} <span>{count}</span>
          </a>
        ))}
      </nav>
      {!selected ? (
        tags.length ? null : (
          <p>No tags yet.</p>
        )
      ) : (
        <>
          <p className="category-count" role="status">
            <strong>#{selected} · </strong>
            {items.length} {items.length === 1 ? "post" : "posts"}
          </p>
          {items.length ? (
            <PostGrid items={items} />
          ) : (
            <p>No posts found for this tag.</p>
          )}
        </>
      )}
    </>
  );
}
