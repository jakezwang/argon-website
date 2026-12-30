#!/usr/bin/env bash
# Run with the Linux ARM64 Argon binary and the tutorial's Python environment.
set -euo pipefail
binary=$(cd "$(dirname "${1:?Pass the path to argon-linux-arm64}")" && pwd)/$(basename "$1")
test -x "$binary" || { echo "Expected an executable at $binary" >&2; exit 1; }
work=$(mktemp -d "${TMPDIR:-/tmp}/mlflow-order.XXXXXXXX")
cid=""
cleanup() {
    if [[ -n "$cid" ]]; then docker rm -fv "$cid" >/dev/null || true; fi
    rm -rf -- "$work"
}
trap cleanup EXIT
cd "$work"
cid=$(docker run --rm --pull=never -d -p 127.0.0.1::27017 \
    --mount "type=bind,src=$binary,dst=/usr/local/bin/argon,readonly" \
    mongo:7.0.48 --replSet rs)
export cid
for i in {1..20}; do
    if docker exec "$cid" mongosh --quiet --eval 'db.adminCommand({ping:1}).ok' >/dev/null 2>&1; then break; fi
    sleep 0.25
done
docker exec "$cid" mongosh --quiet --eval 'rs.initiate({_id:"rs",members:[{_id:0,host:"localhost:27017"}]})'
docker exec "$cid" mongosh --quiet --eval 'for(let i=0;i<60&&!db.hello().isWritablePrimary;i++)sleep(250); if(!db.hello().isWritablePrimary)quit(1)'
export PORT=$(docker port "$cid" 27017/tcp |cut -d: -f2)
export MLFLOW_DISABLE_TELEMETRY=true MLFLOW_DISABLE_AGENT_HINT=1 MLFLOW_ENABLE_ARTIFACTS_PROGRESS_BAR=false
python - <<'PY'
import hashlib
import json
import os
import subprocess
import sys
from importlib.metadata import version
from pathlib import Path
from tempfile import TemporaryDirectory

from mlflow import MlflowClient
from mlflow.exceptions import MlflowException
from pymongo.uri_parser import parse_uri

for p in ("mlflow-mongodb", "mlflow", "pymongo"):
    print(p, version(p))
print(sys.version.split()[0])
url = (
    "mongodb://127.0.0.1:"
    + os.environ["PORT"]
    + "/trial?directConnection=true&serverSelectionTimeoutMS=5000"
)
c = MlflowClient(tracking_uri=url, registry_uri=url)
root = Path.cwd() / "files"
eid = c.create_experiment("fixture", artifact_location=root.as_uri())
run = c.create_run(eid).info.run_id
file = Path("order.json")
file.write_text('{"qty":3}\n')
expected = hashlib.sha256(file.read_bytes()).hexdigest()
c.log_param(run, "order_sha256", expected)
c.log_artifact(run, str(file))
c.set_terminated(run)
uri = "mongodb://localhost:27017/?replicaSet=rs"


def argon(*args):
    return subprocess.check_output(
        [
            "docker",
            "exec",
            "-e",
            "MONGODB_URI=" + uri,
            os.environ["cid"],
            "argon",
            *args,
        ],
        text=True,
    )


print(argon("--version"))
manifest = Path("reference.json")
manifest.write_text(json.dumps(dict(run_id=run, order_sha256=expected)))
argon(
    "import",
    "database",
    "--uri",
    uri,
    "--database",
    "trial",
    "--project",
    "runs",
    "--source-quiesced",
    "--yes",
)
clients = {"source": c}
databases = set()
created = {}
for name in ("left", "right"):
    result = json.loads(
        argon(
            "sandbox",
            "create",
            "-p",
            "runs",
            "--name",
            name,
            "--ttl",
            "1h",
            "-o",
            "json",
        )
    )
    database = result["physical_db"]
    if not database.startswith("argon_br_"):
        raise RuntimeError("Unexpected sandbox name")
    databases.add(database)
    created[name] = database
    dest = url.replace("/trial?", "/" + database + "?")
    clients[name] = MlflowClient(tracking_uri=dest, registry_uri=dest)
if len(databases) != 2:
    raise RuntimeError("Expected two databases")


def verify(uri, target_db, reference):
    if parse_uri(uri)["database"] != target_db:
        return "wrong database"
    client = MlflowClient(tracking_uri=uri, registry_uri=uri)
    run_id = reference["run_id"]
    record = client.get_run(run_id)
    digest = reference["order_sha256"]
    if (
        record.info.status != "FINISHED"
        or record.data.params.get("order_sha256") != digest
    ):
        return "unexpected metadata"
    with TemporaryDirectory() as dest:
        try:
            order = client.download_artifacts(run_id, "order.json", dest)
            actual = hashlib.sha256(Path(order).read_bytes()).hexdigest()
        except (MlflowException, OSError):
            return "unreadable artifact"
    return "verified" if actual == digest else "changed artifact"


ref = json.loads(manifest.read_text())
(saved,) = root.rglob("order.json")
# The marker belongs to one copy. The original run still points to one file.
clients["left"].set_tag(run, "review", "left")
records = [client.get_run(run) for client in clients.values()]
if [r.data.tags.get("review") for r in records] != [None, "left", None]:
    raise RuntimeError("Unexpected review tags")
if len({r.info.artifact_uri for r in records}) != 1:
    raise RuntimeError("Expected one shared artifact URI")
print("Review tag only on left. One shared artifact URI.")
for case, status in [
    ("original", "verified"),
    ("missing", "unreadable artifact"),
    ("replaced", "changed artifact"),
    ("restored", "verified"),
]:
    if case == "missing":
        saved.rename(root / "held")
    if case == "replaced":
        saved.write_bytes(b'{"qty":8}\n')
    if case == "restored":
        (root / "held").replace(saved)
    for name, client in clients.items():
        result = verify(client.tracking_uri, created["left"], ref)
        print(case, name, result)
        if result != (status if name == "left" else "wrong database"):
            raise RuntimeError("Unexpected verification result")
if (
    verify(clients["left"].tracking_uri, created["left"], dict(ref, order_sha256="bad"))
    != "unexpected metadata"
):
    raise RuntimeError("Missed metadata mismatch")
print("metadata mismatch detected")
PY
