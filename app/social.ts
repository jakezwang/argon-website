// Announcements for X that are not blog posts: a release worth telling people
// about, a new integration, a partnership. Blog posts announce themselves
// through the `x` line in app/blog/posts.ts. Both end up in /social.json.
// See "Announcing on X" in AGENTS.md before adding an entry.
export type Announcement = {
  // Never changes and is never reused, e.g. "release/2.14.0".
  id: string;
  date: string; // ISO day it became public
  text: string; // the words of the post, without the link
  // Required: every post sends the reader somewhere. The page on argonlabs.tech
  // that shows the thing, or the release under github.com/argon-lab/.
  url: string;
  // "weekly" is the one post a week about the project, "news" the same slot
  // used for something that happened elsewhere. "partnership" waits for Jake's
  // approval instead of posting on its own.
  kind: "release" | "update" | "weekly" | "news" | "partnership";
  // Where every fact in the text can be checked. Required for "weekly" and
  // "news"; for "news" it is the first-hand source and `published` its date.
  // Not part of the post.
  source?: string;
  published?: string; // ISO day the news itself came out
  hold?: boolean; // true makes this one entry wait for approval
};

export const announcements: Announcement[] = [
  {
    id: "weekly/2026-12-15",
    date: "2026-12-16",
    kind: "weekly",
    text: "26 pull requests were merged into Argon last week. One of them was mine.\n\nThe other 25 came from 12 people. One lets an AI agent undo exactly the merge it applied, which is more than most coworkers offer. It is merged, not released yet.",
    url: "https://github.com/argon-lab/argon/pulls?q=is%3Apr+is%3Amerged+merged%3A2026-12-07..2026-12-13",
    source: "https://github.com/argon-lab/argon/pull/263",
  },
  {
    id: "weekly/2026-12-22",
    date: "2026-12-22",
    kind: "weekly",
    text: "We asked Argon for a temporary MongoDB sandbox lasting 99,999,999,999 minutes. It said yes and set the expiry to 2319.\n\nA contributor has now capped it at one year. It's a sandbox, not a mortgage. Merged, not released yet.",
    url: "https://github.com/argon-lab/argon/pull/316",
    source: "https://github.com/argon-lab/argon/issues/272",
  },
  {
    id: "weekly/2026-12-29",
    date: "2026-12-29",
    kind: "weekly",
    text: "One typo could turn a rehearsal into the real thing.\n\nIn Argon up to 2.13.3, an AI agent that misspelled dry_run while previewing an undo over MCP ran the undo. 2.14.0 refuses arguments it doesn't know. Please upgrade before your agent types again.",
    url: "https://github.com/argon-lab/argon/releases/tag/v2.14.0",
    source: "https://github.com/argon-lab/argon/pull/352",
  },
];
