import release from "./release.json";

// Shared product claims and links. Keep release checks pointed at this file.
export const product = {
  ...release,
  demo: "/demo",
  demoLabel: "Explore walkthrough",
  demoStatus: "Hosted console paused",
  quickstart: "/quickstart",
  guide: `https://github.com/argon-lab/argon/blob/v${release.version}/docs/QUICK_START.md`,
  architecture: `https://github.com/argon-lab/argon/blob/v${release.version}/docs/ARCHITECTURE.md`,
  example: `https://github.com/argon-lab/argon-agents/blob/v${release.sdkVersion}/examples/two_agent_review.py`,
  roadmap: [
    "GCS chunk-store backend",
    "Read-your-writes barrier for the wire proxy",
  ],
};
// Tool names and annotations from the published Argon CLI in release.json.
export const mcpTools: ReadonlyArray<
  readonly [name: string, annotation?: "read-only" | "destructive"]
> = [
  ["argon_sandbox_create"],
  ["argon_sandbox_discard", "destructive"],
  ["argon_sandbox_keep"],
  ["argon_sandbox_extend"],
  ["argon_project_list", "read-only"],
  ["argon_time_travel_query", "read-only"],
  ["argon_branch_list", "read-only"],
  ["argon_connect"],
  ["argon_diff", "read-only"],
  ["argon_merge_preview"],
  ["argon_merge_apply", "destructive"],
  ["argon_undo", "destructive"],
  ["argon_pin_create"],
  ["argon_pin_list", "read-only"],
  ["argon_pin_sandbox"],
  ["argon_snapshot_create"],
];

export const sourceTesting =
  "Importing, following and write-back are tested with MongoDB 6.0, 7.0 and 8.0, with access control and TLS, across primary elections, and on MongoDB Atlas including free M0 and dedicated replica-set M10 sources. The engine is also tested on Atlas M0. Sharded sources are unsupported. Atlas Flex, Atlas failover while following, the console on Atlas and the engine on dedicated Atlas tiers remain untested.";
export const sandboxCredential =
  "argon sandbox create --credential gives the sandbox its own MongoDB user that can read and write only the sandbox's database. Argon revokes that user when it removes the sandbox. Expiry alone does not revoke access. Argon refuses the flag when the engine's own connection is not authenticated, or when the engine runs on MongoDB Atlas. Without --credential the connection string carries the engine's own MongoDB credentials.";
export const mergeCheck =
  "Before approval, you can run argon merge check <plan-id> to see whether an insert or replacement would use a unique key another source document keeps or two documents in the plan would share a key.";
export const mergeCheckLimits =
  "The check reads indexed fields from every document in each affected source collection. It lists partial indexes, indexes with a collation, hashed, text, wildcard and geospatial indexes, and array-valued key paths as unchecked. Apply can still fail and roll back.";

// [title, full text, lead sentence]. The full text is reused by the FAQ,
// llms.txt and several articles, so edit it with those in mind.
export const capabilities = [
  [
    "Branch vs checkout",
    "A branch is lightweight metadata. Checkout materializes a real MongoDB database; readiness, disk use and first-query costs depend on the dataset.",
    "A branch is metadata. A checkout is a real database.",
  ],
  [
    "Isolation and merge",
    "Experiments write to a separate branch database. Applying a reviewed merge explicitly changes the target branch; start the MCP server with --disable-tools argon_merge_apply to keep that step with a person. Use MongoDB credentials and network controls for access isolation.",
    "Nothing reaches the target until a merge is applied.",
  ],
  [
    "Writer attribution",
    "Native driver writes use the actor configured for the branch or run. Separate agents need separate branches; Argon does not identify individual clients sharing one connection.",
    "Attribution is per branch, not per client.",
  ],
  [
    "Capture and undo",
    "A healthy capture process records document changes. Undo requires complete images and retained history. Missing images or unsupported drop/rename operations mark history incomplete and prevent unsafe restoration.",
    "Undo depends on complete capture.",
  ],
  [
    "Retention and pins",
    "Time travel is available within retained history. A position whose history garbage collection has already reclaimed returns an error instead of a partial answer. Pins protect the data they reference while the pin exists; keep backups and choose retention for your workload.",
    "You can go back as far as history is retained.",
  ],
  [
    "Sandbox lifecycle",
    `When the TTL expires, the sandbox becomes eligible for cleanup. A pin on the sandbox blocks cleanup. If the sandbox has a child branch, cleanup removes its database and credential but keeps the branch record its children need. Check the skipped entries in the sweep report before assuming cleanup succeeded. A running REST service or MCP server handles capture and sweeps. With the CLI alone, run argon watch and schedule argon sandbox sweep. Manage the agent process separately. ${sandboxCredential}`,
    "A TTL sets when cleanup can start. It does not stop the agent.",
  ],
  [
    "Manual cleanup",
    "Discard refuses a branch that was never a sandbox, in the CLI, REST and MCP. It still discards a sandbox you kept. Releases before 2.15.0 deleted any branch except main, so upgrade before you automate cleanup. A sandbox kept by such a release without a credential is refused too: delete it with argon branches delete.",
    "Discard only deletes sandboxes.",
  ],
  [
    "Importing and following",
    `argon import database --online copies a replica-set database while it is being written, and argon source follow keeps main current with it, ten to twenty seconds behind on an idle source. A one-time import with --source-quiesced copies a database nobody is writing to. Import again if a release before 2.15.0 made the copy: it did not keep the field order of documents. Index definitions are followed for checkouts; validators are not. Write-back is a CLI step that needs the approval digest of the plan you reviewed. A one-field change keeps the other fields in source order; programmatic writes and undo can store fields in name order. ${sourceTesting}`,
    "Main can follow a database in use. Write-back is a reviewed CLI step.",
  ],
  [
    "Hosted console",
    "Explore the illustrated workflow on this website, or run Argon locally for native MongoDB connections and physical sandboxes.",
    "The hosted console is paused.",
  ],
] as const;
export const featureTranscriptVersion = "2.2.0";

// What a visitor can do with Argon, benefit first. The home page shows the
// name, summary and first command; the features page shows everything.
// Commands and their output were run with the published 2.2.0 CLI against a
// local replica set (IDs and timestamps shortened); rerun them when either
// changes. `transcript` pairs each command with what it printed.
export const features = [
  {
    id: "sandbox",
    short: "Sandboxes",
    name: "Give every run its own database",
    summary:
      "A sandbox is a branch checked out as a real MongoDB database, with a time limit. Any driver connects to it, and main stays as it was.",
    transcript: [
      [
        "argon sandbox create -p shop --name agent-run --ttl 1h",
        [
          'Sandbox "agent-run" forked from main at LSN 3.',
          "Expires: 2026-11-11T13:02:25Z",
          "Connection string:",
          "  mongodb://127.0.0.1:27017/argon_br_6af4…0f37?replicaSet=rs0",
        ],
      ],
    ],
    points: [
      "Creating a branch copies no documents. A branch is a pointer into shared history.",
      "Checkout builds the physical database and prints its connection string.",
      "Checkout also builds the collection's secondary indexes, so unique constraints hold as on the source.",
      "After the TTL expires, check the sweep report to see whether Argon removed the sandbox.",
    ],
    limit:
      "A TTL index is built without its expiry, and an index the data violates is skipped and reported.",
  },
  {
    id: "diff",
    short: "Diff",
    name: "Review changes as a diff",
    summary:
      "See which documents a branch would add, change or remove before anything reaches main.",
    transcript: [
      [
        "argon diff -p shop -b agent-run",
        [
          "Merging agent-run → main",
          "  put    orders/order-1",
          "1 change(s), 0 conflict(s)",
        ],
      ],
    ],
    points: [
      "It compares the data itself, whichever tool or driver wrote it.",
      "The same diff is available over MCP and REST.",
    ],
    limit: "Capture has to be running while the agent writes.",
  },
  {
    id: "merge",
    short: "Merge",
    name: "Merge the plan you reviewed",
    summary:
      "A merge preview is saved as a plan. Nothing from the branch reaches the target until you apply that plan by its ID.",
    transcript: [
      [
        "argon merge preview -p shop -b agent-run",
        [
          "1 change(s), 0 conflict(s)",
          "Plan 6af45958c0be80bef07068a3 saved (pending).",
        ],
      ],
      [
        "argon merge apply 6af45958c0be80bef07068a3",
        ["Merged: 1 change(s) applied."],
      ],
    ],
    points: [
      "Conflicts are reported, never resolved silently.",
      "To keep the decision with a person, start the MCP server with --disable-tools argon_merge_apply.",
    ],
    limit:
      "A preview is something to review. It does not enforce an approval by itself.",
  },
  {
    id: "time-travel",
    short: "Time travel",
    name: "Read or restore an earlier state",
    summary:
      "Query a branch as it was at any retained log position, or restore that state into a new branch.",
    transcript: [
      [
        "argon time-travel query -p shop -b main --lsn 3",
        ["orders: 1 documents"],
      ],
      [
        "argon restore branch -p shop -b main --lsn 3 --as recovered",
        ['Created branch "recovered" at LSN 3'],
      ],
    ],
    points: [
      "Address a state by log position (LSN) or by timestamp.",
      "A position that is no longer retained returns an error, not a partial answer.",
    ],
  },
  {
    id: "undo",
    short: "Undo",
    name: "Undo one agent's writes",
    summary:
      "Revert a range of captured changes, filtered by the actor label of the run that made them. A dry run shows the result first.",
    transcript: [
      [
        "argon undo -p shop -b agent-run --from-lsn 6 --actor agent:planner --dry-run",
        [
          'Undo [6, 6] for actor "agent:planner": 1 document(s) to revert',
          "  restore orders/order-1",
          "Dry run: nothing applied.",
        ],
      ],
    ],
    points: [
      "The undo is recorded in history like any other change.",
      "argon undo --merge <plan-id> reverts the documents one applied merge changed and skips any changed since.",
      "An actor label belongs to a branch, so give each agent its own.",
    ],
  },
  {
    id: "pins",
    short: "Pins",
    name: "Start every eval from the same data",
    summary:
      "A pin names a fixed state of a branch. Each eval run forks a fresh sandbox from it, so every run starts from identical data.",
    transcript: [
      [
        "argon pin create -p shop --name eval-v1",
        [
          'Pinned shop/main at LSN 9 as "eval-v1"',
          "This state now survives GC and resets until the pin is deleted.",
        ],
      ],
      [
        "argon pin sandbox -p shop --name eval-v1 --ttl 1h",
        ['Sandbox "eval-v1-run-5e52bb85" forked from pin "eval-v1" (LSN 9)'],
      ],
    ],
    points: [
      "A pin protects the history it refers to for as long as it exists.",
      "Delete the pin to release that history.",
    ],
    limit:
      "Identical input does not make an agent's output deterministic, and a pin is not a backup.",
  },
  {
    id: "source",
    short: "Follow",
    name: "Start from a database you already run",
    summary:
      "Import a replica-set database while your application keeps writing to it, then keep main current with it. Each sandbox forks from recent data.",
    transcript: [
      [
        "argon import database --database shop --project shop --online --yes",
        [
          "✅ Import Complete",
          "   Documents Imported: 2",
          "   Consistent: LSN 4 is the source at cluster time Timestamp(1795133529, 3)",
          "   main follows database 'shop'; keep it current with: argon source follow -p <project>",
        ],
      ],
      [
        "argon source follow -p shop",
        ["Following the source (Ctrl-C to stop)..."],
      ],
      [
        "argon source status -p shop",
        [
          'Project shop: main follows database "shop"',
          "  Health:      healthy (exact)",
          "  Head:        LSN 4",
        ],
      ],
    ],
    points: [
      "The source connection string is read from ARGON_SOURCE_URI or --uri for each command. It is never stored.",
      "The import publishes the source as it was at one cluster time, and prints which.",
      "Following is a running process and goes one way, from the source into main. While it follows, main refuses ordinary merges, undo and other writes.",
    ],
    limit:
      "The source must be a replica set, not a sharded cluster; MongoDB Atlas works, including the free tier. Validators are not followed.",
  },
  {
    id: "write-back",
    short: "Write-back",
    name: "Write a reviewed change back",
    summary:
      "When main follows a database, a reviewed merge plan is written to that database: in one transaction, and only with the approval digest of the plan you inspected.",
    transcript: [
      [
        "argon merge preview -p shop -b agent-run -o json",
        [
          '    "id": "6aff9071ba561ef8dd48ee43",',
          '    "status": "pending",',
          '    "followed_database": "shop",',
          '    "approval_digest": "ca7810c9…1e9dff86"',
        ],
      ],
      [
        "argon merge apply 6aff9071ba561ef8dd48ee43 --write-back --approve ca7810c9…1e9dff86",
        [
          "Written to the source database: 1 change(s) in one transaction.",
          "main shows them once following has read them from the source (argon source status).",
        ],
      ],
    ],
    points: [
      "The JSON preview shows every before and after image and the plan's approval_digest. argon merge list -p shop --output json shows the same for a saved plan.",
      "Without a matching digest nothing is written. If a planned document changed on the source after the preview, the transaction aborts, nothing is written and the plan stays pending.",
      "Write-back is a CLI step for a person. The MCP server, the REST API and the console do not offer it.",
    ],
    limit: `${mergeCheck} A collision gives a nonzero exit status; the check only reads the source and leaves the plan pending. ${mergeCheckLimits}`,
  },
] as const;
// The two sections about a database in use were recorded later than the rest.
export const sourceTranscriptVersion = "2.8.1";

// Git for MongoDB, command by command: the Git command a developer already
// knows, the Argon command that does the same job for documents, what it does,
// and the feature above that shows it. Rendered on /features and in llms.txt.
// Keep each row true for both tools; where the comparison stops is below.
export const gitMap = [
  [
    "git clone",
    ["argon import database --online"],
    "Copies a replica-set database while it is being written. Unlike a clone, it brings the documents as they are at one moment, without earlier history. Index definitions are recorded and checkouts build them; validators and collection options are not copied.",
    "source",
  ],
  [
    "git pull",
    ["argon source follow"],
    "Keeps main current with the source database. Unlike a pull, it is a running process and goes one way; main accepts no other writes while it follows.",
    "source",
  ],
  [
    "git branch",
    ["argon branches create"],
    "Adds a pointer into shared history. No documents are copied.",
    "sandbox",
  ],
  [
    "git worktree add",
    ["argon sandbox create"],
    "Gives a new branch its own working copy: a real MongoDB database, with a time limit.",
    "sandbox",
  ],
  [
    "git diff",
    ["argon diff"],
    "Lists the documents a branch would add, change or remove.",
    "diff",
  ],
  [
    "git merge",
    ["argon merge preview", "argon merge apply"],
    "Saves the change as a plan to review, then applies exactly that plan.",
    "merge",
  ],
  [
    "git push",
    ["argon merge apply --write-back"],
    "Writes a reviewed plan to the followed database in one transaction. Unlike a push, it needs the plan's approval digest and aborts without writing if a planned document changed on the source after the review.",
    "write-back",
  ],
  [
    "git checkout <commit>",
    ["argon time-travel query"],
    "Reads the data as it was at an earlier position in retained history.",
    "time-travel",
  ],
  [
    "git revert",
    ["argon undo"],
    "Reverses earlier writes with a new change. History is not rewritten.",
    "undo",
  ],
  [
    "git tag",
    ["argon pin create"],
    "Names one fixed state and protects its history while the pin exists.",
    "pins",
  ],
] as const;

// Where the comparison with Git stops. The full limits stay in `capabilities`.
export const gitDifferences = [
  "There is no commit step. A running capture process records each document change.",
  "A merge goes from a branch into its parent and compares whole documents.",
  "Checking out a branch copies its data, so it takes time and storage that depend on the dataset.",
  "Documents are versioned. Indexes are not, but a checkout builds the latest index definitions recorded for its branch. Collection options are not copied.",
  "History older than the retention window can be reclaimed, unless a pin protects it.",
] as const;

// The words the site and the CLI use, defined once.
export const terms = [
  [
    "Branch",
    "A pointer into a project's shared history, plus the writes made after the branch point. Not a copy of your documents.",
  ],
  [
    "Checkout",
    "Building a branch into a physical MongoDB database you can connect to.",
  ],
  [
    "Sandbox",
    "A branch that is forked, checked out and given a time limit in one step, for a single agent run.",
  ],
  [
    "Capture",
    "The process that records document changes made through a driver: argon watch, or a running console, API or MCP server.",
  ],
  [
    "Exact images",
    "Before and after copies of each changed document, enabled per collection. Undo and restore rely on them.",
  ],
  [
    "LSN",
    "Log sequence number: the position of a change in history. Time travel, undo and pins address states by it.",
  ],
  [
    "Merge plan",
    "The saved result of a merge preview. Applying it by ID is what changes the target branch.",
  ],
  ["Pin", "A named, immutable reference to a captured branch state."],
  [
    "Sweep",
    "A cleanup pass that reports which expired sandboxes it removed and which it skipped.",
  ],
] as const;

export const reviewSteps = [
  [
    "Pin the input",
    "Freeze orders at baseline: order-1 costs $49. Both agents fork that same pin, so their starting data is identical.",
  ],
  [
    "Compare proposals",
    "Planner changes the price to $44. Executor proposes $1 on its own branch. Both use ordinary MongoDB driver writes.",
  ],
  [
    "Review before adopting",
    "Inspect the planner diff and apply its merge plan. Main now contains $44. The executor plan surfaces a real conflict against that accepted change.",
  ],
  [
    "Reject and recover",
    "Undo the executor proposal on its branch, then discard it. You can also undo the accepted merge to restore $49; that recovery is recorded in history.",
  ],
] as const;

export const install = {
  cli: `npm install -g argonctl@${release.version} --allow-scripts=argonctl`,
  python: `python3 -m pip install "argon-agents==${release.sdkVersion}"`,
  langgraph: `python3 -m pip install "argon-agents[langgraph]==${release.sdkVersion}"`,
  mcp: `claude mcp add --transport stdio --env MONGODB_URI='mongodb://localhost:27017/?replicaSet=rs0' argon -- argon mcp`,
};

export const limits = {
  branching: capabilities[0][1],
  isolation: capabilities[1][1],
  attribution: capabilities[2][1],
  undo: capabilities[3][1],
  retention: capabilities[4][1],
};
