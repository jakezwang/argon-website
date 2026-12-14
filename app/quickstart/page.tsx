import { pageMetadata } from "../metadata";
import type { ReactNode } from "react";
import CodeBlock from "../components/CodeBlock";
import QuickStartCommand from "../components/QuickStartCommand";
import { install, product } from "../product";

export const metadata = pageMetadata(
  "Quickstart: Run MongoDB Sandboxes for AI Agents Locally",
  "Install the Argon CLI, start local MongoDB, then give two agents their own MongoDB sandboxes and run a real review, merge and undo.",
  "/quickstart",
);

function Step({
  id,
  number,
  title,
  last = false,
  children,
}: {
  id: string;
  number: string;
  title: string;
  last?: boolean;
  children: ReactNode;
}) {
  const badge =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-primary bg-brand-bg text-sm font-semibold tabular-nums text-brand-primary";
  // The rail is the sequence: one line, a numbered node per step.
  return (
    <section
      id={id}
      className="scroll-mt-24 pb-14 sm:grid sm:grid-cols-[2.25rem_minmax(0,1fr)] sm:gap-x-8"
    >
      <div
        aria-hidden="true"
        className="relative hidden justify-center sm:flex"
      >
        <span className={`relative z-10 ${badge}`}>{Number(number)}</span>
        {!last && (
          <span className="absolute -bottom-14 top-9 w-px bg-brand-edge-strong" />
        )}
      </div>
      <div className="min-w-0">
        <h2 className="flex items-center gap-3 text-2xl font-semibold leading-9 text-brand-text">
          <span aria-hidden="true" className={`sm:hidden ${badge}`}>
            {Number(number)}
          </span>
          {title}
        </h2>
        <div className="mt-5 min-w-0 space-y-5 text-sm leading-7">
          {children}
        </div>
      </div>
    </section>
  );
}

export default function Quickstart() {
  return (
    <div className="mx-auto max-w-5xl px-6 pt-14 sm:pt-20">
      <h1 className="page-title max-w-3xl">Run your first MongoDB sandbox</h1>
      <p className="lede mt-6 max-w-2xl">
        Start with a $49 order. Give two agents their own MongoDB sandboxes, let
        each try a different price, review the changes, then verify a merge and
        undo. The example uses real MongoDB writes and needs no model API key.
      </p>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-brand-muted">
        You need Docker, npm or Homebrew, and Python 3.10+. The commands below
        use a macOS or Linux shell and a disposable local database.
      </p>
      <nav
        aria-label="Quickstart steps"
        className="mb-12 mt-8 flex flex-wrap gap-x-7 border-b border-brand-edge pb-6"
      >
        {[
          ["#install", "Install"],
          ["#mongodb", "MongoDB"],
          ["#console", "Console"],
          ["#review", "Run the example"],
          ["#order-review", "Try the standalone return test"],
        ].map(([href, label]) => (
          <a
            key={href}
            className="prose-link inline-flex min-h-11 items-center text-sm font-medium"
            href={href}
          >
            {label}
          </a>
        ))}
      </nav>

      <Step id="install" number="01" title="Install the CLI">
        <p>
          Already installed Argon? Check the version below and continue to
          MongoDB.
        </p>
        <QuickStartCommand showSdk={false} />
        <p>
          For an upgrade, stop the Argon processes sharing your metadata
          database, update them together, then restart them. Read the{" "}
          <a
            className="prose-link"
            href={`https://github.com/argon-lab/argon/blob/v${product.version}/CHANGELOG.md`}
          >
            upgrade notes
          </a>
          .
        </p>
        <p>
          npm 12 blocks package install scripts by default; the flag makes an
          exception for <code>argonctl</code>, whose installer checks the binary
          against the SHA-256 published with the package.
        </p>
        <CodeBlock
          label="Check the installed CLI"
          language="bash"
          code="argon --version"
        />
        <p>
          <span className="text-brand-text">Expected:</span> version{" "}
          {product.version}. The package is named <code>argonctl</code>; the
          command you run is <code>argon</code>.
        </p>
        <details id="source" className="border-t border-brand-edge pt-3">
          <summary className="min-h-11 cursor-pointer py-2 font-medium text-brand-text hover:text-brand-primary">
            Build from source instead
          </summary>
          <p className="mb-4 mt-2">
            For contributors. Requires Git and Go 1.26.11 or a later patched
            release (Go 1.27 users need 1.27.4+). This puts the built CLI on
            PATH for the commands below.
          </p>
          <CodeBlock
            label="Optional source build"
            language="bash"
            code={`git clone --branch v${product.version} https://github.com/argon-lab/argon.git
cd argon
(cd cli && go build -o ../bin/argon .)
export PATH="$PWD/bin:$PATH"`}
          />
        </details>
      </Step>

      <Step id="mongodb" number="02" title="Start MongoDB">
        <p>
          In terminal A, start a local MongoDB 7 replica set. Docker must be
          running; port 27017 must be available.
        </p>
        <CodeBlock
          label="Terminal A · Start MongoDB"
          language="bash"
          code={`docker run -d --name argon-mongo \\
  -p 127.0.0.1:27017:27017 \\
  mongo:7 --replSet rs0`}
        />
        <p>Initialize the replica set once the container is running.</p>
        <CodeBlock
          label="Terminal A · Initialize the replica set"
          language="bash"
          code={`docker exec argon-mongo mongosh --quiet --eval \\
  'rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]})'`}
        />
        <p>
          <span className="text-brand-text">Expected:</span> the response
          includes <code>ok: 1</code>. If MongoDB is still starting and refuses
          the connection, wait a few seconds and retry.
        </p>
        <details className="border-t border-brand-edge pt-4">
          <summary className="min-h-11 cursor-pointer py-2 font-medium text-brand-text hover:text-brand-primary">
            Already have this local container?
          </summary>
          <p className="mt-2">
            Use <code>docker start argon-mongo</code> to restart it. An already
            initialized replica set does not need <code>rs.initiate</code>{" "}
            again. These commands are for the tutorial database; use your own
            connection settings for an existing deployment.
          </p>
        </details>
      </Step>

      <Step id="console" number="03" title="Open the console">
        <p>
          Still in terminal A, point Argon at the replica set and check that it
          can capture document changes.
        </p>
        <CodeBlock
          label="Terminal A · Check MongoDB readiness"
          language="bash"
          code={`export MONGODB_URI='mongodb://localhost:27017/?replicaSet=rs0'
argon doctor`}
        />
        <p>
          <span className="text-brand-text">Expected:</span> all checks show{" "}
          <code>PASS</code>. If the replica set has no primary yet, wait for its
          election and run <code>argon doctor</code> again.
        </p>
        <CodeBlock
          label="Terminal A · Keep the console running"
          language="bash"
          code="argon console --no-browser"
        />
        <p>
          Open{" "}
          <a className="prose-link" href="http://127.0.0.1:1818">
            your local console on port 1818
          </a>
          . Keep this terminal running while agents work: the process manages
          capture and sandbox expiry.
        </p>
      </Step>

      <Step id="review" number="04" title="Run the example" last>
        <p>
          Open terminal B. Download the matching example source, then install
          the Python SDK from PyPI in a virtual environment. Git is required to
          download the example.
        </p>
        <CodeBlock
          label="Terminal B · Get the example"
          language="bash"
          code={`git clone --branch v${product.sdkVersion} https://github.com/argon-lab/argon-agents.git
cd argon-agents`}
        />
        <CodeBlock
          label="Terminal B · Install the Python SDK"
          language="bash"
          code={`python3 -m venv .venv
. .venv/bin/activate
${install.python}`}
        />
        <CodeBlock
          label="Terminal B · Run the two-agent review"
          language="bash"
          code={`ARGON_API_URL=http://127.0.0.1:1818 ARGON_API_TOKEN='' \\
  python examples/two_agent_review.py`}
        />
        <div className="border-l-2 border-brand-primary pl-4">
          <p className="font-medium text-brand-text">
            A successful run prints:
          </p>
          <dl className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 font-mono text-sm">
            <dt className="text-brand-muted">reviewed_price</dt>
            <dd>44</dd>
            <dt className="text-brand-muted">conflicts</dt>
            <dd>1</dd>
            <dt className="text-brand-muted">restored_price</dt>
            <dd>49</dd>
          </dl>
        </div>
        <p>
          The assertions verify identical pinned input, an accepted $44
          proposal, a competing $1 conflict, and the restored $49 order. Find
          the printed project in the local console to inspect its history.
        </p>
        <p>
          If the API connection is refused, check that terminal A is still
          running. The command clears any inherited token for this local run. If
          your console requires authentication, set its token in terminal B and
          remove <code>ARGON_API_TOKEN=&apos;&apos;</code> from the command.
        </p>
        <a
          className="prose-link inline-flex min-h-11 items-center"
          href={product.example}
        >
          Read the complete example
        </a>
      </Step>

      <section className="panel mt-4 p-8 sm:p-10">
        <h2 className="section-title">Connect your own agent</h2>
        <p className="mt-3 max-w-2xl leading-7">
          Your local server is ready. Choose the interface your agent already
          uses.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="/agents#mcp" className="btn-quiet min-h-11">
            Claude / Cursor
          </a>
          <a href="/agents#python" className="btn-quiet min-h-11">
            Python / LangGraph
          </a>
          <a href="/agents#rest" className="btn-quiet min-h-11">
            REST API
          </a>
        </div>
        <p className="mt-6 max-w-2xl text-sm leading-7 text-brand-muted">
          Read the{" "}
          <a className="prose-link" href="/features#capabilities">
            operating limits
          </a>{" "}
          or the{" "}
          <a className="prose-link" href={product.guide}>
            complete setup guide
          </a>{" "}
          before connecting a real workload.
        </p>
      </section>

      <details className="mt-8 border-t border-brand-edge pt-4">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-brand-text">
          Clean up the local quickstart
        </summary>
        <p className="mt-3 text-sm leading-7">
          Stop the console and any watchers, then remove the disposable MongoDB
          container and its volumes. This deletes the local quickstart data.
        </p>
        <CodeBlock
          label="Remove the quickstart database"
          language="bash"
          code="docker rm -fv argon-mongo"
        />
      </details>

      <section
        id="existing-database"
        className="mt-16 scroll-mt-24 border-t border-brand-edge pt-10"
      >
        <h2 className="section-title">Start from a database you already run</h2>
        <div className="mt-4 max-w-2xl space-y-4 leading-7">
          <p>
            The steps above use a disposable database. Argon can also import a
            replica-set database while your application keeps writing to it,
            keep <code>main</code> current with it, and write a change you
            reviewed back to it. Start with staging or a copy of production.
          </p>
        </div>
        <div className="mt-6 max-w-3xl">
          <CodeBlock
            label="Import, follow, sandbox, review, write back"
            language="bash"
            code={`export MONGODB_URI="mongodb://…"           # Argon's own replica set
export ARGON_SOURCE_URI="mongodb://…"      # used per command, never stored
argon import preview  --database myapp --online
argon import database --database myapp --project myapp --online --yes
argon source follow -p myapp               # keep main current from here on
argon sandbox create -p myapp --watch
argon merge preview -p myapp -b <sandbox> --output json
argon merge check <plan-id>                # optional, before approval
argon merge apply <plan-id> --write-back --approve <approval_digest>`}
          />
        </div>
        <div className="mt-6 max-w-2xl space-y-4 text-sm leading-7">
          <p>
            <code>source follow</code> and <code>sandbox create --watch</code>{" "}
            keep running, so give each its own terminal. The JSON preview shows
            every before and after image and the plan&apos;s{" "}
            <code>approval_digest</code>; without a matching digest nothing is
            written.
          </p>
          <ul className="list-disc space-y-2 pl-5 marker:text-brand-edge-strong">
            <li>
              The source has to be a replica set, not a sharded cluster. MongoDB
              Atlas works, including the free tier.
            </li>
            <li>
              Reading and following need <code>find</code>,{" "}
              <code>changeStream</code> and <code>listIndexes</code>; write-back
              also needs <code>readWrite</code>. The import user must be allowed
              to run <code>replSetGetConfig</code>, for example with the{" "}
              <code>clusterMonitor</code> role, except on Atlas M0 and Flex,
              where a fully verified TLS connection to the cluster identifies it
              instead.
            </li>
            <li>
              <code>merge check</code> is optional: it reports unique-key
              collisions before you approve.
            </li>
          </ul>
          <p>
            <a className="prose-link" href="/features#source">
              See the output of each command
            </a>
            , the{" "}
            <a className="prose-link" href="/features#capabilities">
              limits
            </a>
            , or{" "}
            <a
              className="prose-link"
              href="/blog/branch-live-mongodb-write-back"
            >
              the full walkthrough
            </a>
            .
          </p>
        </div>
      </section>

      <section
        id="order-review"
        className="mt-16 scroll-mt-24 border-t border-brand-edge pt-10"
      >
        <h2 className="section-title">Did the return change another order?</h2>
        <div className="mt-4 max-w-2xl space-y-4 leading-7">
          <p>
            A customer requests a return for <code>order-17</code>. Two scripts
            run against separate sandboxes with the same synthetic orders. The
            first changes only <code>order-17</code>. The second also changes{" "}
            <code>order-23</code>. Argon shows both IDs in the second diff, and
            the example flags the extra order for rejection.
          </p>
          <p>
            This standalone test needs Python 3.7 or later, Docker running Linux
            containers and internet access to download MongoDB, Node and the
            pinned Argon CLI. You can skip the setup steps above.
          </p>
          <a
            href="/examples/order-review.py"
            download
            className="btn-quiet min-h-11"
          >
            Download order-review.py
          </a>
          <CodeBlock
            label="Run from the download directory"
            language="bash"
            code="python3 order-review.py"
          />
          <p>
            Expect <code>WITHIN REQUEST</code> for the first run and{" "}
            <code>REJECT; unexpected order-23</code> for the second, followed by{" "}
            <code>PASS</code> after both sandboxes have been discarded.
          </p>
          <p className="text-sm text-brand-muted">
            The test checks the recorded changes, discards both sandboxes and
            verifies the parent and source orders still have their original
            values. It uses temporary Docker containers and needs no customer
            data or model API key.
          </p>
        </div>
      </section>
    </div>
  );
}
