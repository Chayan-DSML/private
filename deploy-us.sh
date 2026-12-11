#!/bin/bash
# Deploy the current site to Cloud Run in us-central1, where custom domains
# are allowed, and map www.tourbhook.com. Copies the live us-central1
# settings, including Razorpay, without printing their values.
set -euo pipefail
gcloud config set project tourbhook-website
python3 - << 'PY'
import json, subprocess, sys
desc = json.loads(subprocess.check_output([
    "gcloud", "run", "services", "describe", "tourbhook",
    "--region=us-central1", "--project=tourbhook-website", "--format=json",
]))
env = desc["spec"]["template"]["spec"]["containers"][0].get("env") or []
lines = []
names = []
for item in env:
    if "value" not in item:
        print("Cannot copy " + item.get("name", ""))
        sys.exit(1)
    names.append(item["name"])
    lines.append(item["name"] + ": " + json.dumps(item["value"]))
open("/tmp/env.yaml", "w").write("\n".join(lines) + "\n")
print("Copied setting names: " + ", ".join(names))
PY
cd "$HOME/tourbhook-site" || exit 1
gcloud run deploy tourbhook \
  --source . \
  --region=us-central1 \
  --project=tourbhook-website \
  --env-vars-file=/tmp/env.yaml \
  --add-cloudsql-instances=tourbhook-website:us-central1:tourbhook-db \
  --memory=2Gi \
  --cpu=1 \
  --no-cpu-throttling \
  --quiet
rm -f /tmp/env.yaml
echo DEPLOY_US_FINISHED
echo "=== domain mappings in us-central1 ==="
gcloud beta run domain-mappings list --region=us-central1 --project=tourbhook-website
if ! gcloud beta run domain-mappings create \
  --service=tourbhook \
  --domain=www.tourbhook.com \
  --region=us-central1 \
  --project=tourbhook-website
then
  echo "Domain mapping already present. The new revision still serves www.tourbhook.com."
fi
echo MAP_FINISHED
