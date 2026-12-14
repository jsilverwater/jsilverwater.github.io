"use client";

import { useSearchParams } from "next/navigation";
import type { Post } from "../../lib/content/posts";
import { PostGrid } from "../../components/PostGrid";
import { categoryUrl, matchesTag, tagIndex } from "../../lib/content/tags";

export function Categories({ posts }: { posts: Post[] }) {
  const params = useSearchParams();
  const selected = params.get("tag")?.trim().replace(/^#/, "") ?? "";
  const indexOnly = !selected && params.get("view") === "index";
  const items = selected
    ? posts.filter((post) => matchesTag(post.tags, selected))
    : posts;
  return (
    <>
      <nav className="tag-index" aria-label="Categories">
        <a
          href="/categories/"
          aria-current={!selected && !indexOnly ? "page" : undefined}
        >
          All posts <span>{posts.length}</span>
        </a>
        {tagIndex(posts).map(({ tag, count }) => (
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
      {indexOnly ? (
        <p>Select a tag to see its posts.</p>
      ) : (
        <>
          <p className="category-count" role="status">
            {selected && <strong>#{selected} · </strong>}
            {items.length} {items.length === 1 ? "post" : "posts"}
          </p>
          {items.length ? (
            <PostGrid items={items} />
          ) : (
            <p>{selected ? "No posts found for this tag." : "No posts yet."}</p>
          )}
        </>
      )}
    </>
  );
}
