import { install } from "../../product";
import ArticleLayout from "../ArticleLayout";
import { getPost } from "../posts";

const post = getPost("undo-ai-agent-merge-mongodb")!;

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

const report =
  "https://github.com/argon-lab/benchmarks/tree/main/reports/2026-12-02-v2.13.2-merge-undo-walkthrough";
const transcript =
  "https://github.com/argon-lab/benchmarks/blob/main/reports/2026-12-02-v2.13.2-merge-undo-walkthrough/transcript.txt";
const cli = "https://github.com/argon-lab/argon/blob/v2.13.2/docs/CLI.md#history-time-travel-undo-restore";
const agentsDoc = "https://github.com/argon-lab/argon/blob/v2.13.2/docs/AGENTS.md";
const changelog = "https://github.com/argon-lab/argon/blob/v2.13.2/CHANGELOG.md";
const undoPR = "https://github.com/argon-lab/argon/pull/222";

const faq = [
  {
    q: "How do I undo an AI agent's change to a MongoDB database after it was merged?",
    a: "With Argon 2.13.0 or newer, run argon undo --merge <plan-id>. It reverts the documents that one merge plan changed on the branch it was merged into, and leaves every other write alone. A document that something else changed after the merge is reported as a conflict and skipped. In our run on 2.13.2 it reverted six of a merge's seven documents and named the seventh.",
  },
  {
    q: "Why not restore a backup or undo everything since the merge?",
    a: "Both take the later writes with them. In our run, an undo by LSN range from the merge onwards planned to revert 14 documents: the merge's seven, an order and a stock update the application made afterwards, and five documents from another agent's merge. Undoing by plan ID planned only the first merge's documents.",
  },
  {
    q: "What happens to a document that changed again after the merge?",
    a: "Argon skips it and reports it as a conflict with the actor and LSN of the later write. An undo restores the whole document as it was before the merge, so restoring it would erase the later write. In our run the application had sold one unit of a product the merge had mispriced; the undo left that document alone, and we corrected its price by hand.",
  },
  {
    q: "Does undoing a merge rewrite history?",
    a: "No. The undo is written as new changes on the branch, so it appears in history and can be undone in turn. Running the same undo a second time changes nothing: every document is reported as modified since the merge.",
  },
  {
    q: "Can I undo a change that was written back to the source database?",
    a: "Not with argon undo. A main branch that follows a source refuses undo, because the source is the only thing that changes it. To reverse a write-back, write another reviewed plan back. Undo by plan ID applies to branches Argon owns, such as the main branch of an imported project that is not following a source.",
  },
];

export default function Page() {
  return (
    <ArticleLayout post={post} faq={faq}>
      <p>
        You reviewed an AI agent&apos;s change to a MongoDB database, approved
        it and merged it. A few hours later it turns out to be wrong. By then
        the database has moved on: the application took orders, and another
        agent&apos;s change was merged too. How do you take back the one bad
        merge without losing everything after it?
      </p>
      <p>
        <strong>
          With Argon 2.13.0 or newer,{" "}
          <code>argon undo --merge &lt;plan-id&gt;</code> reverts the documents
          that one merge changed and nothing else. A document that was changed
          again after the merge is skipped and named, not overwritten.
        </strong>
      </p>
      <p>
        This post runs that on the published release: a bad merge, later
        writes on top of it, the undo, and the one document it refused to
        touch. It also shows what the older way of undoing would have
        reverted, and where undo by plan does not apply.
      </p>

      <h2>What we ran</h2>
      <ul>
        <li>
          <strong>Argon 2.13.2</strong>, installed from npm as{" "}
          <code>argonctl</code>.
        </li>
        <li>
          <strong>MongoDB 7.0.48</strong> as a one-member replica set, in a
          container.
        </li>
        <li>
          A database <code>shop</code> with 200 products,{" "}
          <code>p-000</code> to <code>p-199</code>. Prices are in cents. It is
          imported into an Argon project whose <code>main</code> branch is
          checked out, so an application can write to it, with capture
          running.
        </li>
      </ul>
      <p>
        Every command and its output is in{" "}
        <a href={transcript}>the transcript</a>.{" "}
        <a href={report}>The report</a> has the script that produced it and
        lists what the run does not cover. Below, <code>$MAIN</code> and{" "}
        <code>$PRICING</code> are connection strings Argon returned, and plan
        IDs are shortened with …
      </p>

      <h2>The merge that should not have been approved</h2>
      <p>
        A pricing agent gets a sandbox, a copy of <code>main</code> it can
        write to with any MongoDB driver. Its task: take 5.00 off five audio
        products, add a promo product, retire <code>p-199</code>. It sets the
        price to 500 where it should have subtracted 500.
      </p>
      <pre>
        <code>{`$ mongosh "$PRICING" --eval 'db.products.updateMany({category: "audio", _id: {$lt: "p-020"}}, {$set: {price: 500}}).modifiedCount'
5

$ argon merge preview -p shop -b pricing-agent
Merging pricing-agent → main
  put    products/p-000
  put    products/p-004
  put    products/p-008
  put    products/p-012
  put    products/p-016
  delete products/p-199
  put    products/p-900
7 change(s), 0 conflict(s)

Plan 6b0fc9a6… saved (pending).

$ argon merge apply 6b0fc9a6…
Merged: 7 change(s) applied.`}</code>
      </pre>
      <p>
        Seven changes to the right documents: the preview looks like the task.
        The mistake is in the values, and the reviewer missed it. After the
        merge, <code>p-000</code>, which cost 20.00, costs 5.00 on{" "}
        <code>main</code>.
      </p>

      <h2>The database keeps moving</h2>
      <p>
        Nobody notices yet. The application takes an order, which lowers the
        stock of two products. One of them, <code>p-004</code>, is a product
        the merge mispriced. Then an inventory agent restocks five other
        products in its own sandbox, and that merge is approved as well.
      </p>
      <pre>
        <code>{`$ mongosh "$MAIN" --eval 'db.products.updateOne({_id: "p-004"}, {$inc: {stock: -1}}); db.products.updateOne({_id: "p-150"}, {$inc: {stock: -2}}); db.orders.insertOne({_id: "o-1001", …}).insertedId'
o-1001

$ argon merge list -p shop
PLAN          STATUS     SOURCE→TARGET     CHANGES  CONFLICTS CREATED
6b0fc9d3…     applied    inventory-agent→main        5          0 2026-12-02 07:33:39
6b0fc9a6…     applied    pricing-agent→main        7          0 2026-12-02 07:32:54`}</code>
      </pre>
      <p>
        History on <code>main</code> now reads: the bad merge at LSN 211, the
        application&apos;s writes, then the second merge at LSN 248. An LSN is
        the position of a change in a branch&apos;s history.
      </p>

      <h2>Why undoing everything since the merge is the wrong tool</h2>
      <p>
        Before 2.13.0, <code>argon undo --from-lsn</code> was the way to undo a merge. It
        restores every document touched in a range of history to its state
        before the range. Asked to undo from the bad merge onwards, it plans
        this:
      </p>
      <pre>
        <code>{`$ argon undo -p shop -b main --from-lsn 211 --dry-run
Undo [211, 253]: 14 document(s) to revert
  delete  orders/o-1001
  restore products/p-000
  restore products/p-004
  restore products/p-008
  restore products/p-012
  restore products/p-016
  restore products/p-100
  restore products/p-101
  restore products/p-102
  restore products/p-103
  restore products/p-104
  restore products/p-150
  restore products/p-199
  delete  products/p-900
Dry run: nothing applied.`}</code>
      </pre>
      <p>
        Fourteen documents. Seven belong to the bad merge. The other seven are
        the customer&apos;s order, the stock it consumed and the whole of the
        inventory agent&apos;s merge. A restore from a backup or a{" "}
        <a href="/blog/mongodb-time-travel-vs-point-in-time-recovery">
          point-in-time recovery
        </a>{" "}
        to just before the merge has the same shape: it returns the data to a
        moment, and everything after that moment goes with it.
      </p>

      <h2>Undo the one merge</h2>
      <p>
        From 2.13.0 an applied plan records where its changes sit in history,
        and undo accepts the plan&apos;s ID:
      </p>
      <pre>
        <code>{`$ argon undo --merge 6b0fc9a6… --dry-run
Undo [211, 253] for actor "merge plan 6b0fc9a6…": 6 document(s) to revert
  restore products/p-000
  restore products/p-008
  restore products/p-012
  restore products/p-016
  restore products/p-199
  delete  products/p-900
  CONFLICT products/p-004: modified by "ingest" at LSN 233 — skipped
Dry run: nothing applied.

$ argon undo --merge 6b0fc9a6…
…
Done: 5 restored, 1 deleted.`}</code>
      </pre>
      <p>
        Four prices are restored, the retired product is back, and the promo
        product is gone. The order, the stock it consumed on{" "}
        <code>p-150</code> and the inventory agent&apos;s five documents are
        not in the plan at all. On <code>main</code> afterwards:
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th scope="col">Document</th>
              <th scope="col">After the undo</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>p-000</code></td>
              <td>price 2000, stock 50</td>
              <td>Restored to its state before the merge</td>
            </tr>
            <tr>
              <td><code>p-199</code></td>
              <td>price 21900, stock 50</td>
              <td>The merge deleted it; restored</td>
            </tr>
            <tr>
              <td><code>p-900</code></td>
              <td>absent</td>
              <td>The merge inserted it; deleted</td>
            </tr>
            <tr>
              <td><code>p-100</code></td>
              <td>price 12000, stock 150</td>
              <td>The second merge&apos;s restock, untouched</td>
            </tr>
            <tr>
              <td><code>p-150</code></td>
              <td>price 17000, stock 48</td>
              <td>The order&apos;s stock update, untouched</td>
            </tr>
            <tr>
              <td><code>p-004</code></td>
              <td>price 500, stock 49</td>
              <td>Skipped as a conflict; still mispriced</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>The document it refused to touch</h2>
      <p>
        <code>p-004</code> was changed twice: the merge set its price to 500,
        and then the order took one unit of stock. An undo restores a whole
        document as it was before the merge. For <code>p-004</code> that would
        put the price right and also put the stock back to 50, as if the sale
        had not happened. Argon cannot know which of the two you want, so it
        skips the document and says who wrote to it and where:
      </p>
      <pre>
        <code>{`CONFLICT products/p-004: modified by "ingest" at LSN 233 — skipped`}</code>
      </pre>
      <p>
        <code>ingest</code> is the default label for writes captured on a
        branch, here the application&apos;s. The conflict is per document, not
        per field: the later write changed <code>stock</code> and the merge
        changed <code>price</code>, and it still counts. One line of the
        report is one decision for a person. Here the fix is a single
        update:
      </p>
      <pre>
        <code>{`$ mongosh "$MAIN" --eval 'db.products.updateOne({_id: "p-004"}, {$set: {price: 2400}}).modifiedCount'
1`}</code>
      </pre>

      <h2>Running it twice, and the sandbox that is still there</h2>
      <p>
        The undo is itself written to <code>main</code> as new changes. It
        does not remove the merge from history. Two things follow.
      </p>
      <p>
        Running the same undo again is harmless. Every document of the merge
        has now been modified since, by the undo, so all seven are conflicts
        and nothing is written:
      </p>
      <pre>
        <code>{`$ argon undo --merge 6b0fc9a6…
Undo [211, 304] for actor "merge plan 6b0fc9a6…": 0 document(s) to revert
  CONFLICT products/p-004: modified by "ingest" at LSN 233 — skipped
  CONFLICT products/p-000: modified by "ingest" at LSN 280 — skipped
  …
Done: 0 restored, 0 deleted.`}</code>
      </pre>
      <p>
        And the pricing agent&apos;s sandbox still holds the bad change.
        Undoing a merge does not change the branch it came from. A new preview
        from that sandbox offers the same change again:
      </p>
      <pre>
        <code>{`$ argon merge preview -p shop -b pricing-agent
Merging pricing-agent → main
  put    products/p-000
  …
  CONFLICT products/p-004 (both sides changed since the fork)
6 change(s), 1 conflict(s)`}</code>
      </pre>
      <p>
        Discard the sandbox, or have the agent correct it before anyone
        previews it again. A sandbox created from <code>main</code> after the
        undo reads the corrected data.
      </p>

      <h2>How Argon knows what a merge changed</h2>
      <ul>
        <li>
          When a plan is applied, Argon records the position of its changes
          on the plan: <code>merge_from_lsn</code>, <code>merge_lsn</code> and{" "}
          <code>merge_changes</code>, visible in{" "}
          <code>argon merge list -o json</code>.
        </li>
        <li>
          When the target branch is checked out, the merge is written to its
          MongoDB database, and capture records those writes with the actor{" "}
          <code>merge:&lt;source&gt;</code> and the plan&apos;s ID. That is
          what lets undo tell the merge&apos;s writes from an
          application&apos;s writes to the same branch.
        </li>
        <li>
          Undo restores each document from the image recorded before the
          merge changed it. It is refused while capture has not yet recorded
          the whole merge.
        </li>
      </ul>
      <p>
        The details are in the <a href={cli}>CLI reference</a> and{" "}
        <a href={undoPR}>the pull request</a>. The REST API takes the same
        plan ID as <code>merge_plan_id</code> (
        <a href={agentsDoc}>agent guide</a>).
      </p>

      <h2>Which undo to use</h2>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th scope="col">Approach</th>
              <th scope="col">What it reverts</th>
              <th scope="col">Later writes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Restore a backup or recover to a point in time</td>
              <td>The whole database, to a moment</td>
              <td>Lost</td>
            </tr>
            <tr>
              <td>
                <code>argon undo --from-lsn N</code>
              </td>
              <td>Every document touched since LSN N</td>
              <td>Reverted with the rest (14 documents in this run)</td>
            </tr>
            <tr>
              <td>
                <code>argon undo --from-lsn N --actor A</code>
              </td>
              <td>One actor label&apos;s writes in a range</td>
              <td>Kept; documents they touched are skipped</td>
            </tr>
            <tr>
              <td>
                <code>argon undo --merge PLAN</code>
              </td>
              <td>The documents one applied merge changed</td>
              <td>Kept; documents they touched are skipped (1 in this run)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Undo by actor suits a run you never merged, inside its own sandbox.
        Undo by plan suits a merge you approved and regret, because a plan ID
        names exactly one merge even when the same sandbox was merged more
        than once.
      </p>

      <h2>Limits</h2>
      <ul>
        <li>
          <strong>Skipped documents are yours to fix.</strong> A conflict is
          per document. The undo tells you which ones; it does not merge
          fields.
        </li>
        <li>
          <strong>It needs complete, retained history.</strong> Undo restores
          from images that capture recorded. A document whose image capture
          missed is reported as unrecoverable and skipped, and history that
          retention has reclaimed can no longer be undone.
        </li>
        <li>
          <strong>Not on a branch that follows a source.</strong> While{" "}
          <code>main</code> follows a live database it refuses undo. A{" "}
          <a href="/blog/branch-live-mongodb-write-back">write-back</a> is
          reversed by writing another reviewed plan back.
        </li>
        <li>
          <strong>Plans applied before 2.13.0</strong> have no recorded
          position and are undone by LSN range.
        </li>
        <li>
          <strong>MCP needs Argon 2.14.0.</strong> From that release the MCP
          tool <code>argon_undo</code> accepts a <code>merge_plan_id</code>. In
          the 2.13 releases it takes only an LSN range and an actor.
        </li>
        <li>
          <strong>What this run did not test:</strong> a merge into a branch
          that is not checked out, access control, and MongoDB Atlas. See the{" "}
          <a href="/features#capabilities">current test coverage and limits</a>.
        </li>
      </ul>
      <p>
        The full list for this release is in the{" "}
        <a href={changelog}>changelog</a>.
      </p>

      <h2>Try it</h2>
      <pre>
        <code>{`${install.cli}
export MONGODB_URI="mongodb://…"           # a replica set
argon import database --uri "$MONGODB_URI" --database shop --project shop --source-quiesced --yes
argon sandbox create -p shop --name agent-run --ttl 1h --watch    # the agent writes here
argon merge preview -p shop -b agent-run
argon merge apply <plan-id>
argon merge list -p shop                   # find the plan again later
argon undo --merge <plan-id> --dry-run
argon undo --merge <plan-id>`}</code>
      </pre>
      <p>
        Read the dry run before applying: each <code>CONFLICT</code> line is a
        document you will have to correct yourself.
      </p>
    </ArticleLayout>
  );
}
