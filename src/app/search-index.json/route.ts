import { getPosts } from "../../lib/content/posts";
import { indexDocument } from "../../lib/search/indexer";

export const dynamic = "force-static";
export function GET() {
  return Response.json(getPosts().map(indexDocument));
}
