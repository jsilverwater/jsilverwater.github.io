import { Suspense } from "react";
import { getPosts, summary } from "../../lib/content/posts";
import { Categories } from "./Categories";
import "./categories.css";

export const metadata = { title: "Categories" };

export default function CategoryPage() {
  const posts = getPosts().map(summary);
  return (
    <main className="frame py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Categories</h1>
      <Suspense fallback={<p className="mt-6">Loading categories…</p>}>
        <Categories posts={posts} />
      </Suspense>
    </main>
  );
}
