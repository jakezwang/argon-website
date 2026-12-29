import { pageMetadata } from "../metadata";
import CodeBlock from "../components/CodeBlock";
import { ActionLink } from "../components/Funnel";
import { install, product } from "../product";

export const metadata = pageMetadata(
  "MongoDB Sandboxes for Claude, Cursor and LangGraph Agents",
  "Give each agent run a MongoDB sandbox: connect Claude or Cursor through MCP, use the Python and LangGraph adapter, or call the REST API.",
  "/agents",
);

const integrations = [
  {
    href: "#mcp",
    title: "Claude / Cursor",
    detail: "Give your coding agent Argon tools through MCP.",
  },
  {
    href: "#python",
    title: "Python / LangGraph",
    detail: "Add a branch to your agent run or checkpoint store.",
  },
  {
    href: "#rest",
    title: "REST API",
    detail: "Create sandboxes from any language or HTTP client.",
  },
];

export default function AgentsPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pt-14 sm:pt-20">
      <h1 className="page-title max-w-4xl">MongoDB sandboxes for AI agents</h1>
      <p className="lede mt-6 max-w-2xl">
        Give each run a separate database. Your agent reads and writes with an
        ordinary MongoDB driver, and you review the changes before merging them
        into the parent branch.
      </p>
      <nav
        aria-label="Choose an agent integration"
        className="mt-10 divide-y divide-brand-edge border-y border-brand-edge-strong"
      >
        {integrations.map(({ href, title, detail }) => (
          <a
            key={href}
            href={href}
            className="group grid min-h-20 items-center gap-2 py-5 sm:grid-cols-[13rem_minmax(0,1fr)_auto] sm:gap-6"
          >
            <span className="text-lg font-semibold text-brand-text transition-colors group-hover:text-brand-primary">
              {title}
            </span>
            <span className="text-sm leading-6 text-brand-text-darker">
              {detail}
            </span>
            <svg
              viewBox="0 0 16 16"
              className="hidden h-4 w-4 text-brand-muted transition-colors group-hover:text-brand-primary sm:block"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
            </svg>
          </a>
        ))}
      </nav>
      <p className="mb-14 mt-6 max-w-3xl text-sm leading-7">
        These examples connect to your own local deployment. First{" "}
        <ActionLink
          href={product.quickstart}
          event="quickstart_opened"
          className="prose-link"
        >
          Start locally
        </ActionLink>{" "}
        with MongoDB and the Argon CLI. To see an illustrated review workflow,{" "}
        <ActionLink
          href={product.demo}
          event="demo_opened"
          className="prose-link"
        >
          {product.demoLabel}
        </ActionLink>
        .
      </p>

      <section
        id="mcp"
        className="scroll-mt-24 border-t border-brand-edge py-14"
      >
        <div className="mb-7 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-10">
          <p className="text-sm font-medium text-brand-muted">MCP</p>
          <div>
            <h2 className="mt-2 text-3xl font-semibold leading-tight sm:mt-0">
              Claude and Cursor
            </h2>
            <p className="mt-3 max-w-2xl leading-7">
              The client starts <code>argon mcp</code> as a local process. It
              manages capture and sandbox expiry while it runs; a separate
              console process is optional.
            </p>
          </div>
        </div>
        <div className="space-y-5 text-sm leading-7 sm:ml-62">
          <p>
            After the{" "}
            <a className="prose-link" href="/quickstart#mongodb">
              local MongoDB setup
            </a>
            , create a project once from a terminal:
          </p>
          <CodeBlock
            label="Create the MCP example project"
            language="bash"
            code={`export MONGODB_URI='mongodb://localhost:27017/?replicaSet=rs0'
argon projects create agent-lab`}
          />
          <h3 className="pt-3 text-xl font-semibold text-brand-text">
            Claude Code
          </h3>
          <CodeBlock
            label="Register Argon in Claude Code"
            language="bash"
            code={`claude mcp add --transport stdio \\
  --env MONGODB_URI='mongodb://localhost:27017/?replicaSet=rs0' \\
  argon -- argon mcp`}
          />
          <p>
            Run <code>/mcp</code> in Claude Code to check the connection.{" "}
            <a
              className="prose-link"
              href="https://code.claude.com/docs/en/mcp"
            >
              Claude Code setup reference
            </a>
          </p>
          <h3 className="pt-3 text-xl font-semibold text-brand-text">Cursor</h3>
          <p>
            Add this server to <code>.cursor/mcp.json</code> in your project.
            Merge the <code>argon</code> entry into any existing{" "}
            <code>mcpServers</code> object.
          </p>
          <CodeBlock
            label="Cursor · .cursor/mcp.json"
            language="json"
            code={`{
  "mcpServers": {
    "argon": {
      "type": "stdio",
      "command": "argon",
      "args": ["mcp"],
      "env": {
        "MONGODB_URI": "mongodb://localhost:27017/?replicaSet=rs0"
      }
    }
  }
}`}
          />
          <p>
            Enable the server in Cursor&apos;s MCP settings. If the app cannot
            find <code>argon</code>, use the full executable path printed by{" "}
            <code>command -v argon</code>.{" "}
            <a className="prose-link" href="https://cursor.com/docs/mcp">
              Cursor setup reference
            </a>
          </p>
          <div className="rounded-(--radius-panel) border border-brand-edge bg-brand-surface p-5">
            <p className="font-medium text-brand-text">Check the connection</p>
            <p className="mt-2">
              Ask: &ldquo;List the branches in the agent-lab project, then
              create a 30-minute sandbox. Show me its branch name.&rdquo; You
              should see <code>main</code> and a new sandbox. The tools include{" "}
              <code>argon_sandbox_create</code>, <code>argon_diff</code> and{" "}
              <code>argon_merge_preview</code>.
            </p>
          </div>
          <p>
            Give the agent the sandbox connection for data writes. Each tool
            declares whether it only reads and whether it can destroy data, so
            clients that ask before destructive calls ask before a merge, an
            undo or a discard.
          </p>
          <h3 className="pt-3 text-xl font-semibold text-brand-text">
            Keep the merge decision with a person
          </h3>
          <p>
            By default the agent can apply a merge plan it prepared itself. You
            can withhold that tool, so it is neither listed nor callable, and
            apply the plan you reviewed from a terminal.
          </p>
          <CodeBlock
            label="Register Argon without the merge tool"
            language="bash"
            code={`claude mcp add --transport stdio \\
  --env MONGODB_URI='mongodb://localhost:27017/?replicaSet=rs0' \\
  argon -- argon mcp --disable-tools argon_merge_apply

# after reading the plan the agent prepared
argon merge apply <plan-id>`}
          />
          <p>
            <code>--disable-tools</code> takes a comma-separated list.{" "}
            <code>argon mcp --read-only</code> offers only the branch list, diff
            and pin list tools. In Cursor, add the same flags to{" "}
            <code>args</code>.
          </p>
          <p id="followed-source">
            On a project whose <code>main</code>{" "}
            <a className="prose-link" href="/features#source">
              follows a database you already run
            </a>
            , an ordinary merge into <code>main</code> is refused, whoever asks
            for it. The agent can still open sandboxes, diff and prepare a plan.
            Writing that plan to the database is a person&apos;s CLI step,{" "}
            <code>
              argon merge apply &lt;plan-id&gt; --write-back --approve
              &lt;digest&gt;
            </code>
            , and is not offered over MCP, REST or the console.
          </p>
        </div>
      </section>

      <section
        id="python"
        className="scroll-mt-24 border-t border-brand-edge py-14"
      >
        <div className="mb-7 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-10">
          <p className="text-sm font-medium text-brand-muted">Python</p>
          <div>
            <h2 className="mt-2 text-3xl font-semibold leading-tight sm:mt-0">
              A sandbox for your agent run
            </h2>
            <p className="mt-3 max-w-2xl leading-7">
              The Python client calls your local API on port 1818. Keep{" "}
              <a className="prose-link" href="/quickstart#console">
                the console running
              </a>{" "}
              before trying this example.
            </p>
          </div>
        </div>
        <div className="space-y-5 text-sm leading-7 sm:ml-62">
          <p>
            Use Python 3.10+. This installs SDK {product.sdkVersion} from PyPI.
          </p>
          <CodeBlock
            label="Create a Python environment"
            language="bash"
            code={`python3 -m venv .venv
. .venv/bin/activate
${install.python}`}
          />
          <p>
            Save this as <code>agent_run.py</code> and run{" "}
            <code>python agent_run.py</code>. Each run creates a fresh sandbox.
          </p>
          <CodeBlock
            label="agent_run.py"
            language="python"
            code={`import json
from argon_agents import ArgonClient

argon = ArgonClient("http://127.0.0.1:1818")
argon.get_or_create_project("agent-lab")
run = argon.create_sandbox("agent-lab", ttl_minutes=30)
db = run.pymongo_database()
db.create_collection(
    "orders", changeStreamPreAndPostImages={"enabled": True}
)
db.orders.insert_one({"_id": "order-1", "price": 49})
db.orders.update_one({"_id": "order-1"}, {"$set": {"price": 44}})

print("Branch:", run.branch)
print(json.dumps(run.diff(), indent=2))
plan = argon.merge_preview("agent-lab", run.branch)
print("Review this plan:", plan["id"])
# Inspect the plan in the console before applying it.`}
          />
          <p>
            <span className="text-brand-text">Expected:</span> a branch name, an{" "}
            <code>orders</code> diff containing price 44, and a merge plan ID.
            The proposal does not change the parent branch unless you apply a
            reviewed merge. After 30 minutes the sandbox is eligible for cleanup
            on a successful sweep. Manage the agent process separately. For code
            you do not trust, create the sandbox with <code>--credential</code>,
            or pass <code>credential=True</code> to the Python SDK: its
            connection string then carries a MongoDB user that can reach only
            that sandbox&apos;s database. Argon revokes this user when it
            removes the sandbox. Check the sweep report for skipped sandboxes.
            See the{" "}
            <a
              className="prose-link"
              href="/blog/disposable-mongodb-sandbox-for-ai-agents#ttl-experiment"
            >
              local TTL experiment
            </a>{" "}
            for what happens when the service stops or restarts.
          </p>
          <details className="border-y border-brand-edge py-3">
            <summary className="min-h-11 cursor-pointer py-2 text-lg font-semibold text-brand-text hover:text-brand-primary">
              Use it with LangGraph
            </summary>
            <div className="mt-3 space-y-5 pb-2">
              <p>Add the LangGraph extra to the same virtual environment:</p>
              <CodeBlock
                label="Install the LangGraph adapter"
                language="bash"
                code={install.langgraph}
              />
              <p>
                In an existing LangGraph application, replace its checkpointer
                when you compile the graph:
              </p>
              <CodeBlock
                label="Connect your existing LangGraph builder"
                language="python"
                code={`from argon_agents import ArgonClient, ArgonCheckpointSaver

argon = ArgonClient("http://127.0.0.1:1818")
argon.get_or_create_project("agent-memory")
saver = ArgonCheckpointSaver.from_sandbox(
    argon, "agent-memory", ttl_minutes=30
)
graph = builder.compile(checkpointer=saver)
# Invoke your graph with a configurable thread_id as usual.`}
              />
              <p>
                The graph&apos;s checkpoints now live on that sandbox. LangGraph
                rewinds steps within a thread; Argon can fork the whole
                checkpoint store for another run. To give the graph a MongoDB
                user that reaches only this sandbox, add{" "}
                <code>credential=True</code>, which needs SDK 0.6.0 and an
                authenticated engine.{" "}
                <a
                  className="prose-link"
                  href={`https://github.com/argon-lab/argon-agents/tree/v${product.sdkVersion}#langgraph`}
                >
                  Read the adapter reference
                </a>
              </p>
            </div>
          </details>
          <a
            className="prose-link inline-flex min-h-11 items-center"
            href="/quickstart#review"
          >
            Run the complete two-agent review and undo example
          </a>
        </div>
      </section>

      <section
        id="rest"
        className="scroll-mt-24 border-t border-brand-edge py-14"
      >
        <div className="mb-7 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-10">
          <p className="text-sm font-medium text-brand-muted">REST API</p>
          <div>
            <h2 className="mt-2 text-3xl font-semibold leading-tight sm:mt-0">
              Use your own language
            </h2>
            <p className="mt-3 max-w-2xl leading-7">
              HTTP manages projects and sandboxes; the returned MongoDB
              connection handles data reads and writes. Start{" "}
              <a className="prose-link" href="/quickstart#console">
                the local console
              </a>{" "}
              first.
            </p>
          </div>
        </div>
        <div className="space-y-5 text-sm leading-7 sm:ml-62">
          <p>Create this example project once:</p>
          <CodeBlock
            label="Create a project over REST"
            language="bash"
            code={`curl --fail-with-body -sS http://127.0.0.1:1818/api/v1/projects \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"rest-agent"}'`}
          />
          <p>
            Use this example only in a trusted local test environment. By
            default, the returned MongoDB URI uses the engine&apos;s access.
          </p>
          <CodeBlock
            label="Create a sandbox over REST"
            language="bash"
            code={`curl --fail-with-body -sS \\
  http://127.0.0.1:1818/api/v1/projects/rest-agent/sandboxes \\
  -H 'Content-Type: application/json' \\
  -d '{"ttl_minutes":30,"actor":"agent:rest-example"}'`}
          />
          <p>
            <span className="text-brand-text">Expected:</span> JSON with{" "}
            <code>branch</code>, <code>connection_string</code> and{" "}
            <code>expires_at</code>. If the project already exists, skip the
            first request.
          </p>
          <p>
            To restrict a worker to its sandbox database, replace the JSON
            after <code>-d</code> in the sandbox request with the body below.
            This requires an{" "}
            <a className="prose-link" href="/features#capabilities">
              authenticated engine that can create users
            </a>
            . Use the singular <code>credential</code>. The API rejects{" "}
            <code>credentials</code> (plural) with HTTP 400. Omitting the field
            uses the engine’s MongoDB credentials.
          </p>
          <CodeBlock
            label="Request a sandbox-scoped MongoDB user"
            language="json"
            code={`{"credential":true,"ttl_minutes":30,"actor":"agent:rest-example"}`}
          />
          <p>
            If the console requires an API token, add{" "}
            <code>-H "Authorization: Bearer $ARGON_API_TOKEN"</code> to both
            requests. This token controls HTTP access. MongoDB enforces the
            permissions of the user in the connection string.
          </p>
          <div
            id="security"
            className="rounded-(--radius-panel) border border-brand-edge bg-brand-surface p-5"
          >
            <p className="font-medium text-brand-text">Local by default</p>
            <p className="mt-2">
              The console and API listen on <code>127.0.0.1</code> and, without
              a token, answer only requests addressed to <code>localhost</code>{" "}
              or a loopback address; list other hostnames in{" "}
              <code>ARGON_ALLOWED_HOSTS</code>. The wire proxy also listens on
              loopback unless you pass <code>--allow-remote</code>, and it does
              not authenticate clients. Set <code>ARGON_API_TOKEN</code> and use
              MongoDB authentication before exposing either one.{" "}
              <a
                className="prose-link"
                href="https://github.com/argon-lab/argon/security/policy"
              >
                Security policy and reporting
              </a>
              .
            </p>
          </div>
          <a
            className="prose-link inline-flex min-h-11 items-center"
            href={`https://github.com/argon-lab/argon/blob/v${product.version}/docs/AGENTS.md#rest-control-plane`}
          >
            REST reference: diff, merge, history and pins
          </a>
        </div>
      </section>

      <p className="mt-8 max-w-3xl text-sm leading-7 text-brand-muted">
        Use a separate branch per agent run. See{" "}
        <a className="prose-link" href="/features#capabilities">
          the operating limits
        </a>{" "}
        for capture, retention and access controls.
      </p>
    </div>
  );
}
