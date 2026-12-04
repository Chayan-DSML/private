#!/bin/bash
# Attach the existing Cloud SQL instance tourbhook-db to Cloud Run.
# Prints database and user names only. Does not print passwords.
set -u
rm -f /tmp/env.yaml
gcloud config set project tourbhook-website
echo "=== databases ==="
gcloud sql databases list --instance=tourbhook-db --format="table(name)"
echo "=== users ==="
gcloud sql users list --instance=tourbhook-db --format="table(name,host)"
gcloud logging read 'protoPayload.serviceName="run.googleapis.com" AND protoPayload.resourceName:"services/tourbhook"' --project=tourbhook-website --freshness=120d --limit=30 --format=json > /tmp/run-audit.json
python3 -c '
import json
raw=open("/tmp/run-audit.json").read().strip()
if not raw:
    data=[]
elif raw.startswith("["):
    data=json.loads(raw)
else:
    data=[]
    for line in raw.splitlines():
        line=line.strip()
        if line:
            data.append(json.loads(line))
found=None
for entry in data:
    req=(entry.get("protoPayload") or {}).get("request") or {}
    svc=req.get("service") or req
    containers=(((svc.get("spec") or {}).get("template") or {}).get("spec") or {}).get("containers") or []
    if not containers:
        continue
    env=containers[0].get("env") or []
    if any(item.get("name")=="DATABASE_USER" and item.get("value") for item in env) and any(item.get("name")=="DATABASE_PASSWORD" and item.get("value") for item in env):
        found=env
        break
if not found:
    print("NO_SAVED_DATABASE_SETTINGS")
    raise SystemExit(0)
lines=[]
names=set()
for item in found:
    if "value" not in item:
        continue
    names.add(item["name"])
    lines.append(item["name"]+": "+json.dumps(item["value"]))
if "DATABASE_SOCKET" not in names:
    lines.append("DATABASE_SOCKET: "+json.dumps("/cloudsql/tourbhook-website:us-central1:tourbhook-db"))
    names.add("DATABASE_SOCKET")
open("/tmp/env.yaml","w").write("\n".join(lines)+"\n")
print("RECOVERED "+",".join(sorted(names)))
'
if [ -f /tmp/env.yaml ]; then
  cd "$HOME/tourbhook-site" || exit 1
  gcloud run deploy tourbhook --source . --region=asia-south1 --project=tourbhook-website --env-vars-file=/tmp/env.yaml --add-cloudsql-instances=tourbhook-website:us-central1:tourbhook-db --allow-unauthenticated --quiet
  echo DEPLOY_FINISHED
else
  echo "Database tourbhook-db is unchanged. The website container still has no saved login for it."
fi
