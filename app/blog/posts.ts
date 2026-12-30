// Blog post registry. Each entry drives the /blog index, per-post metadata,
// the article header, and the sitemap. Keep newest first is handled by sort.
export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO (published)
  updated?: string; // ISO (last meaningful edit) — used for freshness signals
  tags: string[];
  readingMinutes: number;
  // The words posted on X when this post goes live, without the link, or
  // `false` to publish without announcing. A post dated 2026-12-03 or later
  // must have one or the other: `npm run test:social` fails without it.
  // See "Announcing on X" in AGENTS.md.
  x?: string | false;
};

export const posts: Post[] = [
  {
    slug: "verify-mlflow-artifacts-mongodb-sandboxes",
    title: "How to Verify MLflow Artifacts in MongoDB Sandboxes",
    description:
      "Two MongoDB sandboxes can point to one MLflow artifact. Run a local test that catches a wrong database, a missing file and a same-size replacement.",
    date: "2026-12-30",
    updated: "2026-12-30",
    tags: ["MongoDB", "MLflow", "Testing"],
    readingMinutes: 4,
    x: false,
  },
  {
    slug: "verify-mongodb-restore-before-agent-tests",
    title: "How to Verify a MongoDB Restore Before Running Agent Tests",
    description:
      "Three mongorestore runs reported success. Only one had the right test data. Reproduce both failures and preview one write in a MongoDB sandbox.",
    date: "2026-12-16",
    updated: "2026-12-16",
    tags: ["MongoDB", "AI Agents", "Testing"],
    readingMinutes: 4,
    x: false,
  },
  {
    slug: "undo-ai-agent-merge-mongodb",
    title: "Undo One AI Agent's Merge in MongoDB Without Losing Later Writes",
    description:
      "An agent's change was approved and merged, then other writes landed. argon undo --merge reverts that one merge and skips documents changed since. A run on Argon 2.13.2, with its limits.",
    date: "2026-12-02",
    updated: "2026-12-28",
    tags: ["MongoDB", "AI Agents", "Undo"],
    readingMinutes: 8,
    x: "On Argon 2.13.2: merge an AI agent's bad change into MongoDB, then let orders and a second agent's merge land on top.\n\nUndo everything since: 14 documents reverted.\n\nUndo just that merge: 6 reverted, the 7th left alone because an order had changed it.",
  },
  {
    slug: "mongodb-atlas-sandbox-review-write-back",
    title: "MongoDB Atlas Sandboxes for AI Agents: Argon Now Supports Free M0 and M10",
    description:
      "Give AI agents sandbox copies of a MongoDB Atlas database, review what they changed, and write approved changes back. Tested on free M0 and M10 with Argon 2.12.",
    date: "2026-11-23",
    updated: "2026-11-23",
    tags: ["MongoDB", "Atlas", "AI Agents"],
    readingMinutes: 11,
  },
  {
    slug: "mongodb-sandbox-indexes-scoped-credentials",
    title: "MongoDB Sandboxes That Refuse What Production Refuses",
    description:
      "Argon 2.11 builds a database's secondary indexes in every sandbox, and 2.10 can give each sandbox its own MongoDB user, revoked on discard. A transcript on the published release, what it costs, and the limits.",
    date: "2026-11-21",
    updated: "2026-11-21",
    tags: ["MongoDB", "AI Agents", "Security"],
    readingMinutes: 8,
  },
  {
    slug: "branch-live-mongodb-write-back",
    title: "Branch a Live MongoDB Database and Write Reviewed Changes Back",
    description:
      "Import a MongoDB database while it is being written, follow it, let an agent work in a sandbox, review the diff, and write the approved change back in one transaction. A full run on Argon 2.8.0, with its limits.",
    date: "2026-11-19",
    updated: "2026-11-21",
    tags: ["MongoDB", "Branching", "AI Agents"],
    readingMinutes: 10,
  },
  {
    slug: "argon-2-5-diff-merge-before-after",
    title: "Argon 2.5: Diff and Merge Preview Now Follow the Change",
    description:
      "Argon 2.5.0 builds diffs and merge plans from the documents a branch changed. Before and after at up to a million documents, and what still reads a whole collection.",
    date: "2026-11-18",
    updated: "2026-11-21",
    tags: ["MongoDB", "Branching", "Database"],
    readingMinutes: 9,
  },
  {
    slug: "argon-vs-dumbodb-response-to-dolthub",
    title: "Argon vs DumboDB: What DoltHub’s Comparison Got Right",
    description:
      "DoltHub compared Argon with DumboDB and measured both. Their account of Argon is accurate. Our own measurements, the trade-off, and what we are changing.",
    date: "2026-11-17",
    updated: "2026-11-21",
    tags: ["Comparison", "MongoDB", "Branching"],
    readingMinutes: 13,
  },
  {
    slug: "connect-code-sandbox-to-mongodb-sandbox-boxd",
    title:
      "Connect a Code Sandbox to a MongoDB Sandbox: A Runnable Example with boxd",
    description:
      "Run agent-written code on an isolated boxd machine against an Argon MongoDB sandbox, using a database user made for one run. Output, failure paths and limits.",
    date: "2026-11-17",
    updated: "2026-11-20",
    tags: ["AI Agents", "MongoDB", "Sandbox"],
    readingMinutes: 11,
  },
  {
    slug: "code-sandbox-vs-data-sandbox-for-ai-agents",
    title:
      "Code Sandboxes Isolate What Agents Run. What Isolates What They Write?",
    description:
      "A code sandbox contains agent-written code, not its database writes. See what a MongoDB data sandbox adds, with a runnable example and its limits.",
    date: "2026-11-11",
    updated: "2026-11-21",
    tags: ["AI Agents", "MongoDB", "Sandbox"],
    readingMinutes: 8,
  },
  {
    slug: "validate-mongodb-agent-catalog-changes",
    title:
      "Zero Conflicts, Wrong Price: Validate MongoDB Agent Catalog Changes",
    description:
      "Run five synthetic MongoDB MCP cases to validate catalog proposals before merging: derived prices, unexpected fields, extra documents and deletes.",
    date: "2026-11-03",
    tags: ["MongoDB", "AI Agents", "Data Review"],
    readingMinutes: 8,
  },
  {
    slug: "mongodb-mcp-sandbox-reviewed-merge-tutorial",
    title:
      "A Reproducible MongoDB MCP Tutorial: From Sandbox to Reviewed Merge",
    description:
      "Run a local MongoDB MCP example: create a sandbox, write with PyMongo, inspect the saved merge plan, then explicitly merge or discard the changes.",
    date: "2026-10-20",
    updated: "2026-11-19",
    tags: ["MCP", "AI Agents", "MongoDB"],
    readingMinutes: 9,
  },
  {
    slug: "two-ai-agents-one-mongodb-document",
    title: "What Happens When Two AI Agents Change the Same MongoDB Document?",
    description:
      "A Python walkthrough of database branches, merge conflicts, and undo, using one order and two competing price changes.",
    date: "2026-09-08",
    updated: "2026-12-02",
    tags: ["AI Agents", "MongoDB", "Data Review"],
    readingMinutes: 7,
  },
  {
    slug: "mongodb-mcp-server-versioned-sandboxes",
    title: "MCP + MongoDB: Versioned Sandboxes for Agent Tool-Calls",
    description:
      "Use Argon’s MCP server to create MongoDB sandboxes, review merges, undo changes, and pin a starting state. Learn which tools manage branches and how drivers access the data.",
    date: "2026-07-08",
    updated: "2026-12-28",
    tags: ["MCP", "AI Agents", "MongoDB"],
    readingMinutes: 7,
  },
  {
    slug: "mongodb-time-travel-vs-point-in-time-recovery",
    title: "MongoDB Time Travel vs Point-in-Time Recovery",
    description:
      "Compare MongoDB point-in-time recovery with Argon historical reads and branches: recovery scope, retained history, and when to use each workflow.",
    date: "2026-07-08",
    updated: "2026-09-27",
    tags: ["MongoDB", "Time Travel", "Backup"],
    readingMinutes: 8,
  },
  {
    slug: "mongodb-database-branching-explained",
    title: "MongoDB Database Branching, Explained",
    description:
      "Learn how MongoDB branching works with Argon: lightweight branch metadata, physical checkout, document diffs, and an explicit merge review workflow.",
    date: "2026-07-08",
    updated: "2026-11-21",
    tags: ["MongoDB", "Branching", "Database"],
    readingMinutes: 8,
  },
  {
    slug: "database-branching-tools-compared",
    title:
      "Database Branching Tools Compared: Neon, PlanetScale, Dolt, lakeFS, and Argon",
    description:
      "Compare Neon, PlanetScale, Dolt, DumboDB, lakeFS, and Argon by data model, branch workflow, and review boundaries. Sources checked November 2026.",
    date: "2026-07-08",
    updated: "2026-11-21",
    tags: ["Comparison", "Branching", "Database"],
    readingMinutes: 9,
  },
  {
    slug: "disposable-mongodb-sandbox-for-ai-agents",
    title: "A Disposable MongoDB Sandbox for Every AI Agent",
    description:
      "Give each AI agent a MongoDB sandbox with Argon. Learn branch-per-agent isolation, dataset pins, TTL cleanup, and the capture requirements for undo.",
    date: "2026-07-08",
    updated: "2026-12-28",
    tags: ["AI Agents", "MCP", "MongoDB"],
    readingMinutes: 9,
  },
];

export const getPost = (slug: string): Post | undefined =>
  posts.find((p) => p.slug === slug);

export const sortedPosts = (): Post[] =>
  [...posts].sort((a, b) => b.date.localeCompare(a.date));
