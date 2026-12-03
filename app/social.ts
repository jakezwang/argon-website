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
  // "partnership" waits for Jake's approval instead of posting on its own.
  kind: "release" | "update" | "partnership";
  hold?: boolean; // true makes this one entry wait for approval
};

export const announcements: Announcement[] = [];
