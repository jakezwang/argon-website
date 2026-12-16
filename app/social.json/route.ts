import { sortedPosts } from "../blog/posts";
import { announcements } from "../social";

export const dynamic = "force-static";

const base = "https://argonlabs.tech";

// The posts this site wants announced on X. A worker outside this repository
// reads the file, checks every entry and queues the ones that pass.
export function GET() {
  const posts = [
    ...sortedPosts()
      .filter(
        (post): post is typeof post & { x: string } =>
          typeof post.x === "string",
      )
      .map((post) => ({
        id: `blog/${post.slug}`,
        date: post.date,
        kind: "post",
        text: post.x.trim(),
        url: `${base}/blog/${post.slug}`,
      })),
    // `source` and `published` are for the check and the reviewer, not the post.
    ...announcements.map(({ source, published, ...item }) => ({
      ...item,
      text: item.text.trim(),
    })),
  ];
  return new Response(
    JSON.stringify({ version: 1, source: "argon", posts }, null, 2),
    {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    },
  );
}
