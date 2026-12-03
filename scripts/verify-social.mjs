// Checks every X announcement before it ships: the worker that posts them would
// refuse a bad entry anyway, but only after the site is live and without telling
// this repository. The rules here are the ones in that worker.
// Usage: node scripts/verify-social.mjs
import { posts } from "../app/blog/posts.ts";
import { announcements } from "../app/social.ts";

const LINK_PREFIXES = [
  "https://argonlabs.tech/",
  "https://github.com/argon-lab/",
];
const MAX = 280;
const LINK = 2 + 23; // a blank line, then X's fixed count for any link

// X counts most Latin text as 1 per character and everything else as 2.
const light = (cp) =>
  cp <= 0x10ff ||
  (cp >= 0x2000 && cp <= 0x200d) ||
  (cp >= 0x2010 && cp <= 0x201f) ||
  (cp >= 0x2032 && cp <= 0x2037);
export const weight = (text) =>
  [...text.normalize("NFC")].reduce(
    (n, ch) => n + (light(ch.codePointAt(0)) ? 1 : 2),
    0,
  );

export function problems(entries) {
  const found = [];
  const ids = new Set();
  for (const entry of entries) {
    const say = (message) => found.push(`${entry.id}: ${message}`);
    if (!/^[\w./-]{1,120}$/.test(entry.id ?? ""))
      say("the id may only use letters, digits and . _ / -");
    if (ids.has(entry.id)) say("the id is used twice");
    ids.add(entry.id);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(entry.date ?? "") ||
      Number.isNaN(Date.parse(entry.date))
    )
      say("the date must be YYYY-MM-DD");
    const text = (entry.text ?? "").trim();
    if (!text) say("the text is empty");
    if (/https?:\/\/|www\./i.test(text))
      say("the text contains a link; put it in `url`");
    if (/(^|[^\w])@\w/.test(text)) say("the text mentions an account with @");
    if ((text.match(/(^|\s)#\w/g) ?? []).length > 2)
      say("more than two hashtags");
    // Every post sends the reader to the site, so an entry without a link is refused.
    if (typeof entry.url !== "string" || !entry.url) {
      say("no link; every post needs a `url`");
    } else if (!LINK_PREFIXES.some((prefix) => entry.url.startsWith(prefix))) {
      say(`the link must start with one of ${LINK_PREFIXES.join(", ")}`);
    }
    const total = weight(text) + LINK;
    if (total > MAX) say(`too long for X: ${total} of ${MAX}`);
  }
  return found;
}

// A blog post published from this day on has to say what happens to it on X:
// an `x` line, or `x: false`. CI is the one step every author goes through,
// whichever tool wrote the post, so the rule is checked here.
const ANNOUNCE_FROM = "2026-12-03";
export const silent = (list) =>
  list
    .filter((post) => post.date >= ANNOUNCE_FROM && post.x === undefined)
    .map((post) => post.slug);
const HOW = `Every blog post dated ${ANNOUNCE_FROM} or later needs an \`x\` line in app/blog/posts.ts.
About two hours after the post is live, the line is posted on Jake's X account
with the link to the post added. Nobody approves it a second time.

  x: "One fact from the post that makes a reader want the rest.",

True as written and stated in the post; plain words; no @ mentions, no link,
at most two hashtags; at most 255 characters (Chinese and emoji count 2);
nothing about Jake's employer or the military.
To publish without announcing, write \`x: false\`.
More: "Announcing on X" in AGENTS.md.`;

const entries = [
  ...posts
    .filter((post) => typeof post.x === "string")
    .map((post) => ({
      id: `blog/${post.slug}`,
      date: post.date,
      text: post.x,
      url: `https://argonlabs.tech/blog/${post.slug}`,
    })),
  ...announcements,
];

if (process.argv.includes("--self-test")) {
  const bad = problems([
    {
      id: "a",
      date: "2026-12-02",
      text: "x".repeat(256),
      url: "https://argonlabs.tech/blog/a",
    },
    {
      id: "a",
      date: "soon",
      text: "hi @you https://x.test #a #b #c",
      url: "https://example.com/",
    },
    { id: "b", date: "2026-12-02", text: "A release with nowhere to go." },
  ]);
  const expected = [
    "too long",
    "used twice",
    "YYYY-MM-DD",
    "contains a link",
    "mentions an account",
    "hashtags",
    "must start with",
    "no link",
  ];
  const missed = expected.filter(
    (part) => !bad.some((line) => line.includes(part)),
  );
  const clean = problems([
    {
      id: "ok",
      date: "2026-12-02",
      text: "x".repeat(255),
      url: "https://argonlabs.tech/blog/a",
    },
  ]);
  const quiet = silent([
    { slug: "new-no-line", date: ANNOUNCE_FROM },
    { slug: "new-with-line", date: ANNOUNCE_FROM, x: "A line." },
    { slug: "new-opted-out", date: "2027-01-05", x: false },
    { slug: "old-no-line", date: "2026-12-02" },
  ]);
  if (missed.length || clean.length || quiet.join() !== "new-no-line") {
    console.error("Self-test failed.", { missed, clean, quiet });
    process.exit(1);
  }
  console.log(
    "Self-test passed: every rule catches its bad entry, and a full-length entry passes.",
  );
}

const quietPosts = silent(posts);
if (quietPosts.length) {
  console.error(
    `Blog posts published without an \`x\` line:\n${quietPosts.map((slug) => `  ${slug}`).join("\n")}\n\n${HOW}`,
  );
  process.exit(1);
}

const found = problems(entries);
if (found.length) {
  console.error(
    `X announcements with problems:\n${found.map((line) => `  ${line}`).join("\n")}`,
  );
  process.exit(1);
}
console.log(
  `${entries.length} X announcement${entries.length === 1 ? "" : "s"} checked.`,
);
