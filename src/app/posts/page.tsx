import { PostGrid } from "../../components/PostGrid";
import { getPosts } from "../../lib/content/posts";
export const metadata = { title: "Posts" };
export default function Posts() {
  return (
    <main className="frame py-16">
      <h1 className="mb-10 text-4xl font-semibold tracking-tight">Posts</h1>
      <PostGrid items={getPosts()} />
    </main>
  );
}
