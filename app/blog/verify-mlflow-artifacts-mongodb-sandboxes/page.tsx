import ArticleLayout from "../ArticleLayout";
import { getPost } from "../posts";

const post = getPost("verify-mlflow-artifacts-mongodb-sandboxes")!;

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
    q: "Does copying an MLflow tracking database copy the artifacts?",
    a: "The MongoDB integration stores run metadata. A copied run can still reference the original file. Compare the artifact URIs before you edit or remove anything.",
  },
  {
    q: "Can a finished MLflow run have a missing artifact?",
    a: "Yes. Moving our order file left the run marked FINISHED. Downloading the file into an empty directory exposed the failure.",
  },
];

export default function Page() {
  return (
    <ArticleLayout post={post} faq={faq}>
      <p>
        We made two copies of a MongoDB tracking database for an agent test.
        A review tag we added on the left stayed on the left. When we changed
        the quantity in an order file from 3 to 8, both copies read 8.
        So did the original.
      </p>
      <p>
        Before replaying an evaluation, check the database name and download
        the input into a fresh directory. Compare the bytes with a digest you
        saved before the test. A successful download alone would have let
        the wrong order through.
      </p>

      <h2>One run, three records, one file</h2>
      <p>
        Argon provides MongoDB sandboxes for AI agents, with Git for MongoDB
        underneath. In this experiment the database held an MLflow run.
        The run pointed to <code>order.json</code> on the host filesystem.
        As the <a href="https://www.mongodb.com/docs/atlas/ai-integrations/mlflow/">MongoDB integration guide</a> explains,
        MLflow writes artifacts to a separate store.
      </p>
      <p>
        We logged a synthetic order, saved its SHA-256 and run ID outside
        MongoDB, and stopped writing to the source. We imported the database
        into Argon and created two sandboxes. All three records had the same
        <code> artifact_uri</code>. The table shows what happened when we asked
        for the left sandbox and changed only the file.
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>File on disk</th><th>Download on the left</th><th>Check</th></tr></thead>
          <tbody>
            <tr><td>Original, qty 3</td><td>Returned qty 3</td><td>Verified</td></tr>
            <tr><td>Moved aside</td><td>Raised MlflowException</td><td>Unreadable</td></tr>
            <tr><td>Same length, qty 8</td><td>Returned qty 8</td><td>Digest mismatch</td></tr>
            <tr><td>Original restored</td><td>Returned qty 3</td><td>Verified</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        In every row we also passed the source and right-hand connection
        strings to the same check. It rejected both before downloading.
        A file digest alone cannot catch this mix-up. On the first row all
        three connections would give you exactly the bytes you expected.
      </p>

      <h2>Run the failure cases locally</h2>
      <p>
        We used an ARM64 Mac, Docker with Linux ARM64 containers, Python
        3.12.14 and <a href="https://github.com/argon-lab/argon/releases/tag/v2.14.1">Argon 2.14.1</a>.
        Start in an empty directory. Read the{" "}
        <a download href="/examples/mlflow-order.sh">complete test script</a>{" "}
        before running it. It creates a disposable single-node replica set,
        binds MongoDB to a random loopback port and removes the container
        and temporary files on exit. Use a private development machine.
        The test database has no authentication.
      </p>
      <pre><code>{`set -e
uv venv --python 3.12
source .venv/bin/activate
uv pip install --only-binary :all: mlflow==3.18.2 mlflow-mongodb==1.0.0 pymongo==4.20.3
curl -fLO https://github.com/argon-lab/argon/releases/download/v2.14.1/argon-linux-arm64
echo '16c9fb63618a3f265f2f207a5424a47e611745a3bc02bd85f33239f2e8c623ea  argon-linux-arm64' | shasum -a 256 -c -
chmod +x argon-linux-arm64
docker pull mongo:7.0.48
curl -fLO https://argonlabs.tech/examples/mlflow-order.sh
bash mlflow-order.sh "$PWD/argon-linux-arm64"`}</code></pre>
      <p>
        Look for these four lines among the checks. The script exits
        successfully when it detects each planted failure and verifies
        the restored file. An unexpected result stops the script.
      </p>
      <pre><code>{`original left verified
missing left unreadable artifact
replaced left changed artifact
restored left verified`}</code></pre>

      <h2>What to keep in your evaluation runner</h2>
      <p>
        Save <code>physical_db</code> from the intended sandbox’s creation
        response. Read the actual connection string from the worker’s
        configuration. Deriving both names from that string would make
        the comparison pass even if the worker connected to the source.
        Our test fixes the server. Matching a database name alone cannot
        establish which server answered.
      </p>
      <p>
        Use the run ID in your saved reference. Check that the run finished
        and that its recorded digest agrees with your reference. Then
        download and hash the file. In the example, call the script’s
        <code> verify</code> function like this to stop a real replay on
        any failed check.
      </p>
      <pre><code>{`result = verify(worker_uri, created["left"], ref)
if result != "verified":
    raise SystemExit(result)`}</code></pre>
      <p>
        Why a fresh directory? In a separate test we downloaded the order,
        moved the source file aside and retried. MLflow raised an error
        but the old download was still there. Code that ignores the error
        and opens the old path can report a perfect match.
      </p>
      <p>
        For independent outputs, we created a new run in each copy of
        the same experiment. With the same local storage root, the two
        new runs got different paths. Editing the left file then affected
        only the left download. Check the actual paths and storage
        permissions before relying on this behavior with a remote store.
        We tested local files only.
      </p>
      <p>
        If your input lives entirely in MongoDB, start with the{" "}
        <a href="/blog/verify-mongodb-restore-before-agent-tests">restore checks for synthetic orders</a>.
        For the boundaries of a database sandbox, see{" "}
        <a href="/features#capabilities">what Argon copies and tracks</a>.
      </p>
    </ArticleLayout>
  );
}
