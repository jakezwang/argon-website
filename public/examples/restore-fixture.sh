#!/bin/bash
set -eu
# Pass the absolute path to the Argon 2.13.3 Linux ARM64 executable.
binary=${1:?Pass the absolute path to argon-linux-arm64}
[[ "$binary" = /* && -f "$binary" && -x "$binary" ]] || exit 2
docker run -i --pull=never --rm --network none \
  --mount "type=bind,src=$binary,dst=/usr/local/bin/argon,readonly" \
  mongo:7.0.48 bash -es <<'INNER'
mongod --replSet rs --bind_ip localhost --fork --logpath /tmp/log
mongosh --quiet --eval "rs.initiate({_id:\"rs\",members:[{_id:0,host:\"localhost:27017\"}]})"
mongosh --quiet --eval "for(let i=0;i<40&&!db.hello().isWritablePrimary;i++)sleep(250); if(!db.hello().isWritablePrimary)throw Error(\"no primary\"); db.getSiblingDB(\"synthetic\").orders.insertOne({_id:1,qty:2})"
export MONGODB_URI="mongodb://localhost:27017/?replicaSet=rs"
argon --version
mongodump --version
mongorestore --version
mongodump --db synthetic --archive=/tmp/old
mongosh --quiet --eval 'db.getSiblingDB("synthetic").orders.updateOne({_id:1},{$set:{qty:3}})'
mongodump --db synthetic --archive=/tmp/current
mongosh --quiet --eval 'db.getSiblingDB("dirty").orders.insertOne({_id:2,qty:1})'
for dest in dirty stale clean; do
  archive=current
  if [[ "$dest" == stale ]]; then archive=old; fi
  mongorestore --archive="/tmp/$archive" --nsFrom='synthetic.*' --nsTo="$dest.*" --stopOnError
done
# Exit codes 41 and 42 belong to this example.
check_fixture(){
  mongosh "mongodb://localhost:27017/$1" --quiet --eval '
    const docs=db.orders.find().sort({_id:1}).toArray()
    print(db.getName(), JSON.stringify(docs))
    if(docs.length!==1) quit(41)
    if(docs[0]._id!==1 || docs[0].qty!==3 || Object.keys(docs[0]).length!==2) quit(42)'
}
for pair in dirty:41 stale:42 clean:0 synthetic:0; do
  rc=0
  check_fixture "${pair%:*}" || rc=$?
  echo "fixture $pair actual=$rc"
  test "$rc" = "${pair#*:}"
done
check_fixture clean
argon import database --uri "$MONGODB_URI" --database clean --project rehearsal --source-quiesced --yes
argon sandbox create -p rehearsal --name trial --ttl 1h --watch -o json >/tmp/session.json &
pid=$!
for i in {1..100}; do
  if grep -q connection_string /tmp/session.json; then break; fi
  sleep 0.1
done
grep -q '"capture_managed": true' /tmp/session.json
uri=$(sed -n 's/.*"connection_string": *"\([^"]*\)".*/\1/p' /tmp/session.json)
[[ "$uri" == mongodb://localhost:27017/argon_br_* ]]
mongosh "$uri" --quiet --eval 'if(db.orders.updateOne({_id:1,qty:3},{$set:{reviewed:true}}).matchedCount!==1 || db.orders.countDocuments({reviewed:true})!==1) quit(1); print("trial reviewed=1")'
mongosh --quiet --eval 'for (const name of ["synthetic","clean"]) { const orders=db.getSiblingDB(name).orders; if(orders.countDocuments()!=1 || orders.countDocuments({reviewed:{$exists:true}})!=0) quit(1); print(name,"unchanged") }'
check_fixture synthetic
check_fixture clean
# Allow a bounded interval for the watcher to record the write.
for attempt in {1..20}; do
  argon merge preview -p rehearsal -b trial >/tmp/plan
  if grep -Fq "1 change(s), 0 conflict(s)" /tmp/plan; then break; fi
  sleep 0.25
done
cat /tmp/plan
grep -Fq "1 change(s), 0 conflict(s)" /tmp/plan
kill -TERM "$pid"
wait "$pid" || true
INNER
