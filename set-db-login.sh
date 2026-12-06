#!/bin/bash
# Ask for the existing tourbhook database password in this terminal and
# attach tourbhook-db. The password is not printed.
set -u
gcloud config set project tourbhook-website
read -r -s -p "Password for database user tourbhook: " DBPASS
echo
if [ -z "${DBPASS}" ]; then
  echo "No password entered. Stopped."
  exit 1
fi
export DBPASS
python3 - << 'PY'
import json, os, subprocess, sys
desc = json.loads(subprocess.check_output([
    "gcloud", "run", "services", "describe", "tourbhook",
    "--region=asia-south1", "--project=tourbhook-website", "--format=json",
]))
containers = desc["spec"]["template"]["spec"]["containers"]
env = containers[0].get("env") or []
merged = {}
order = []
secret_refs = []
for item in env:
    name = item.get("name")
    if not name:
        continue
    if "value" in item:
        if name not in order:
            order.append(name)
        merged[name] = item["value"]
    elif "valueFrom" in item:
        secret_refs.append(name)
if secret_refs:
    print("STOP_SECRET_REFS " + ",".join(secret_refs))
    sys.exit(2)
updates = {
    "DATABASE_SOCKET": "/cloudsql/tourbhook-website:us-central1:tourbhook-db",
    "DATABASE_NAME": "tourbhook",
    "DATABASE_USER": "tourbhook",
    "DATABASE_PASSWORD": os.environ["DBPASS"],
}
for name, value in updates.items():
    if name not in order:
        order.append(name)
    merged[name] = value
lines = [name + ": " + json.dumps(merged[name]) for name in order]
open("/tmp/merged-env.yaml", "w").write("\n".join(lines) + "\n")
print("Setting names: " + ", ".join(order))
PY
status=$?
unset DBPASS
if [ "$status" -ne 0 ]; then
  rm -f /tmp/merged-env.yaml
  echo "Stopped before changing the service."
  exit "$status"
fi
gcloud run services update tourbhook \
  --region=asia-south1 \
  --project=tourbhook-website \
  --add-cloudsql-instances=tourbhook-website:us-central1:tourbhook-db \
  --env-vars-file=/tmp/merged-env.yaml \
  --quiet
rm -f /tmp/merged-env.yaml
echo UPDATE_FINISHED
