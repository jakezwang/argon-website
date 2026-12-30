import ArticleLayout from "../ArticleLayout";
import { getPost } from "../posts";

const post = getPost("verify-mongodb-restore-before-agent-tests")!;

export const metadata = {
  twitter: {
    card: "summary_large_image",
    title: post.title,
    description: post.description,
    images: ["/og.png"],
  },
  title: post.title,
  description: post.description,
  alternates: { canonical: `/blog/${post.slug}` },
  openGraph: {
    type: "article",
    siteName: "Argon",
    url: `https://argonlabs.tech/blog/${post.slug}`,
    title: post.title,
    description: post.description,
    images: [{ url: "/og.png", width: 1200, height: 630 }],
    publishedTime: post.date,
    modifiedTime: post.updated,
  },
};

const faq = [
  {
    q: "How can two MongoDB restores have the same count and different data?",
    a: "An older archive can contain exactly the same document IDs with different field values. Compare the fields that decide the test outcome with expected values saved alongside the test.",
  },
  {
    q: "Does mongorestore --stopOnError detect a stale test fixture?",
    a: "A valid archive from the wrong run can restore successfully. In our test the older order passed the restore and failed a separate quantity check.",
  },
];

export default function Page() {
  return (
    <ArticleLayout post={post} faq={faq}>
      <p>
        An agent should flag orders for review when the quantity reaches three.
        You run the test and see one change. A teammate runs it and sees none.
        Before comparing prompts, ask both runs to print order 1.
      </p>
      <p>
        We restored a single MongoDB collection three times. Each run reported
        one document restored and zero failures. Only one target was ready for
        the test. To catch both mistakes, check which documents exist and
        which side of the decision threshold they fall on.
      </p>
      <h2>Three successful restores, one usable starting point</h2>
      <p>
        We saved an order with <code>qty: 2</code>, took a dump, changed the
        quantity to three and took another dump. We paused writes during each
        dump. The test expects exactly one order with <code>_id: 1</code> and{" "}
        <code>qty: 3</code>. We kept that expectation in the test script so a
        stale archive could never supply its own answer.
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>Restore target</th><th>Orders after restore</th><th>Test result</th></tr></thead>
          <tbody>
            <tr><td>Reused database, current dump</td><td>Order 1 plus an old order 2</td><td>Count failed</td></tr>
            <tr><td>Empty database, older dump</td><td>Order 1, quantity 2</td><td>Count and ID passed. Quantity failed.</td></tr>
            <tr><td>Empty database, current dump</td><td>Order 1, quantity 3</td><td>Passed</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        We used <a href="https://www.mongodb.com/docs/database-tools/mongorestore/">mongorestore</a>{" "}
        with <code>--stopOnError</code> and mapped the same source namespace
        into three databases. The extra order had a different ID, so it
        survived the insert. Starting with an empty destination fixes that
        case. It still leaves the choice of archive up to you.
      </p>
      <h2>Run the experiment locally</h2>
      <p>
        We used Bash, Docker on ARM64, MongoDB 7.0.48, Database Tools
        100.20.1 and the Linux ARM64 binary from{" "}
        <a href="https://github.com/argon-lab/argon/releases/tag/v2.13.3">Argon 2.13.3</a>.
        In a new directory, download the binary and inspect the{" "}
        <a href="/examples/restore-fixture.sh" download>complete test script</a>{" "}
        before running it. The checksum below comes from the release’s SHA256SUMS.
      </p>
      <pre><code>{`curl -fLO https://github.com/argon-lab/argon/releases/download/v2.13.3/argon-linux-arm64
echo '855100c006d99508cecc10ef03df6c9d76e6c4c4f1e87059385c5557edc9b912  argon-linux-arm64' | shasum -a 256 -c - &&
  chmod +x argon-linux-arm64
curl -fLO https://argonlabs.tech/examples/restore-fixture.sh
docker pull mongo:7.0.48
bash restore-fixture.sh "$PWD/argon-linux-arm64"`}</code></pre>
      <p>
        The script starts a disposable single-node replica set inside one
        container with external networking disabled. It mounts the binary
        read-only, uses synthetic orders and removes the container and its
        anonymous volumes on exit. The interrupt to the watcher at the end
        is intentional.
      </p>
      <h2>Stop before the first write</h2>
      <p>
        Here is the check inside the script. Exit codes 41 and 42 are local
        to this test. The script expects both failures in the control runs
        and requires a pass before importing the clean database.
      </p>
      <pre><code>{`const docs = db.orders.find().sort({_id: 1}).toArray()
if (docs.length !== 1) quit(41)
if (docs[0]._id !== 1 || docs[0].qty !== 3 ||
    Object.keys(docs[0]).length !== 2) quit(42)`}</code></pre>
      <p>
        This collection fits in memory. For a larger test, query a bounded
        set of IDs and check the collection count separately. Include an
        example just below the threshold and one at it. Add explicit type
        checks if your application distinguishes BSON numeric types.
      </p>
      <h2>Preview the write from the verified copy</h2>
      <p>
        Argon provides MongoDB sandboxes for AI agents, with Git for MongoDB
        underneath. We imported the quiet copy, created a sandbox with{" "}
        <code>--watch</code> and used its connection string for a deterministic
        stand-in for the agent. The existing orders collection received one write.
      </p>
      <pre><code>{`db.orders.updateOne({_id: 1, qty: 3}, {$set: {reviewed: true}})`}</code></pre>
      <p>
        The equality filter encodes the exact input for this case. A changed
        quantity makes the match count zero and stops the script. We checked
        the review flag inside the sandbox and reran the original assertions
        on both the source and the restored database. Both still contained
        just order 1 with quantity three and no review flag.
      </p>
      <pre><code>{`$ argon merge preview -p rehearsal -b trial
Merging trial → main
  put    orders/~argon:bson:DAAAABBpAAEAAAAA
1 change(s), 0 conflict(s)`}</code></pre>
      <p>
        We left the plan pending. If a run produces an empty preview, check
        the fixture, the update’s match count and whether capture has caught
        up before changing the prompt. This experiment measures database
        state. It makes no prediction about a model’s decisions.
      </p>
      <p>
        If the order lives in a file referenced by a run, check the file too.
        See <a href="/blog/verify-mlflow-artifacts-mongodb-sandboxes">how to verify MLflow artifacts across MongoDB sandboxes</a>.
      </p>
      <h2>What if the source keeps changing?</h2>
      <p>
        A field check can catch a stale order while missing a change in a
        second collection. For a test that depends on both orders and stock,
        check their relationship too. If you need a consistent point in time,
        plan for it before exporting. In our replica set,{" "}
        <code>mongodump --db synthetic --oplog</code> failed because{" "}
        <a href="https://www.mongodb.com/docs/database-tools/mongodump/">the oplog option requires a full replica set member dump</a>.
        We used a quiet local source throughout. For hosted data, see{" "}
        <a href="/blog/mongodb-atlas-sandbox-review-write-back">the Atlas workflow and its limits</a>.
      </p>
    </ArticleLayout>
  );
}
