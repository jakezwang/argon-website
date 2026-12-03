<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Writing copy for this site

Each fact has one home; other pages link to it.

- **Limits, test coverage and caveats** live in `capabilities` in
  `app/product.ts` and render once, under "What to expect" on /features. Other
  pages say the user-facing point in one sentence and link to
  `/features#capabilities` (or the feature section). Do not interpolate
  `sourceTesting`, `mergeCheckLimits` or a `capabilities` body into another
  page.
- **Describe the current release only.** No "From 2.x", "(from 2.x)" or "on
  older versions" in product pages; that history belongs in the changelog.
  Blog posts keep their dated wording, with `LaterReleasesNote` for later
  changes.
- **Lead with the answer.** A FAQ answer starts with a direct sentence and
  stays within two or three; the JSON-LD reuses it, so it must stand alone.
- When a release adds a feature, update its section on /features and, if
  users will ask about it, one FAQ entry. Check the duplicate-sentence count
  across pages before and after.

# Announcing on X

Jake's X account announces what this site publishes. A worker outside this
repository reads `/social.json` every 15 minutes, checks each new entry and
puts it in his posting queue two hours ahead. **An entry that reaches
production is posted under his name without anyone approving it first**, so
write it with the same care as the page it points to.

- **A blog post** announces itself: add an `x` line to its entry in
  `app/blog/posts.ts`, in the same commit as the post. A post dated
  2026-12-03 or later must have the line, or `x: false` when Jake has said
  not to announce it. `npm run test:social` fails without one or the other
  and prints these rules, so this holds whichever tool wrote the post.
- **Anything else** goes in `app/social.ts`: a release people should hear
  about (a new minor or major version, not a patch), a new integration, a
  partnership. Use `kind: "partnership"` whenever another company or person
  is named as working with Argon; those wait for Jake's approval.
- **Every entry carries a link**, so the post sends its reader to the site. A
  blog post links to itself. An entry in `app/social.ts` needs a `url`: the
  page on argonlabs.tech that shows the thing, or the release under
  `github.com/argon-lab/`. The check and the worker both refuse an entry
  without one.
- Do not add lines for pages that are already more than a few days old.

What to write:

- One fact from the page, stated so that a reader wants the rest: a number,
  a before and after, a thing that broke. It must be true as written and be
  on the page itself. No claim the page does not make.
- Plain words. No `@` mentions, no links in the text, at most two hashtags,
  nothing about Jake's employer or the military.
- At most 255 characters (Chinese and emoji count 2); the link takes the rest.
  `npm run test:social` checks all of this and runs in CI.
- An id is posted once. Changing the text after it is live does not post it
  again, and reusing an id posts nothing.

