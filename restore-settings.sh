#!/bin/bash
# Put the previous Cloud Run settings back on the current us-central1
# revision. Keeps the database settings that are working now. Prints names only.
set -u
gcloud config set project tourbhook-website
REGION=us-central1
SERVICE=tourbhook
mapfile -t REVS < <(gcloud run revisions list --service="$SERVICE" --region="$REGION" --project=tourbhook-website --format='value(metadata.name)' --sort-by='~metadata.creationTimestamp')
if [ "${#REVS[@]}" -lt 2 ]; then
  echo "No previous revision to copy."
  exit 1
fi
CURRENT="${REVS[0]}"
PREVIOUS=""
for REV in "${REVS[@]:1}"; do
  NAMES=$(gcloud run revisions describe "$REV" --region="$REGION" --project=tourbhook-website --format='value(spec.containers[0].env[].name)')
  if echo "$NAMES" | tr ';,' '\n' | grep -Eq '^(SMTP_HOST|JWT_SECRET|RAZORPAY_KEY_ID|ADMIN_EMAIL)$'; then
    PREVIOUS="$REV"
    break
  fi
done
if [ -z "$PREVIOUS" ]; then
  echo "No previous revision has mail, admin, or payment settings."
  exit 0
fi
echo "Current revision: $CURRENT"
echo "Previous revision: $PREVIOUS"
export CURRENT PREVIOUS REGION SERVICE
python3 - << 'PY'
import json, os, subprocess
region = os.environ["REGION"]
def env_of(revision):
    desc = json.loads(subprocess.check_output([
        "gcloud", "run", "revisions", "describe", revision,
        "--region=" + region, "--project=tourbhook-website", "--format=json",
    ]))
    merged = {}
    order = []
    for item in desc["spec"]["containers"][0].get("env") or []:
        name = item.get("name")
        if not name or "value" not in item:
            continue
        if name not in order:
            order.append(name)
        merged[name] = item["value"]
    return merged, order
old, old_order = env_of(os.environ["PREVIOUS"])
new, _new_order = env_of(os.environ["CURRENT"])
order = list(old_order)
for name in new:
    if name not in order:
        order.append(name)
    if name.startswith("DATABASE_"):
        old[name] = new[name]
    elif name not in old:
        old[name] = new[name]
lines = [name + ": " + json.dumps(old[name]) for name in order if name in old]
open("/tmp/merged-env.yaml", "w").write("\n".join(lines) + "\n")
print("Setting names: " + ", ".join(name for name in order if name in old))
PY
gcloud run services update "$SERVICE" \
  --region="$REGION" \
  --project=tourbhook-website \
  --env-vars-file=/tmp/merged-env.yaml \
  --quiet
rm -f /tmp/merged-env.yaml
echo RESTORE_FINISHED
