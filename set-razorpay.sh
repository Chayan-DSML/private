#!/bin/bash
# Attach Razorpay to the live us-central1 service. The key secret is typed
# in this terminal and is not printed. Other settings stay in place.
set -u
gcloud config set project tourbhook-website
REGION=us-central1
SERVICE=tourbhook
read -r -p "Razorpay Key ID (rzp_live_... or rzp_test_...): " KEY_ID
read -r -s -p "Razorpay Key Secret: " KEY_SECRET
echo
KEY_ID=$(printf '%s' "$KEY_ID" | tr -d '[:space:]')
KEY_SECRET=$(printf '%s' "$KEY_SECRET" | tr -d '[:space:]')
if ! [[ "$KEY_ID" =~ ^rzp_(test|live)_[A-Za-z0-9]{8,}$ ]]; then
  echo "That Key ID does not look like a Razorpay key. Nothing was changed."
  exit 1
fi
if [ "${#KEY_SECRET}" -lt 8 ]; then
  echo "The Key Secret is missing. Nothing was changed."
  exit 1
fi
export KEY_ID KEY_SECRET REGION SERVICE
trap 'unset KEY_ID KEY_SECRET; rm -f /tmp/merged-env.yaml' EXIT
MODE=$(python3 - << 'PY'
import base64, os, sys, urllib.error, urllib.request
key_id = os.environ["KEY_ID"]
secret = os.environ["KEY_SECRET"]
token = base64.b64encode(f"{key_id}:{secret}".encode()).decode()
request = urllib.request.Request(
    "https://api.razorpay.com/v1/payments?count=1",
    headers={"Authorization": f"Basic {token}"},
)
try:
    with urllib.request.urlopen(request, timeout=20) as response:
        status = response.status
except urllib.error.HTTPError as error:
    status = error.code
except Exception:
    print("Could not reach Razorpay. Nothing was changed.", file=sys.stderr)
    sys.exit(1)
if status == 401:
    print("Razorpay refused these keys. Nothing was changed.", file=sys.stderr)
    sys.exit(1)
if status != 200:
    print(f"Razorpay returned {status}. Nothing was changed.", file=sys.stderr)
    sys.exit(1)
print("live" if key_id.startswith("rzp_live_") else "test")
PY
)
status=$?
if [ "$status" -ne 0 ]; then
  exit "$status"
fi
echo "Razorpay accepted the keys. Mode: $MODE"
echo "Key ID: $KEY_ID"
if [ "$MODE" = "live" ]; then
  read -r -p "Live keys charge real money. Type yes to attach them: " CONFIRM
  if [ "$CONFIRM" != "yes" ]; then
    echo "Stopped. Nothing was changed."
    exit 1
  fi
fi
python3 - << 'PY'
import json, os, subprocess, sys
region = os.environ["REGION"]
service = os.environ["SERVICE"]
desc = json.loads(subprocess.check_output([
    "gcloud", "run", "services", "describe", service,
    "--region=" + region, "--project=tourbhook-website", "--format=json",
]))
env = desc["spec"]["template"]["spec"]["containers"][0].get("env") or []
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
for name, value in (
    ("RAZORPAY_KEY_ID", os.environ["KEY_ID"]),
    ("RAZORPAY_KEY_SECRET", os.environ["KEY_SECRET"]),
):
    if name not in order:
        order.append(name)
    merged[name] = value
lines = [name + ": " + json.dumps(merged[name]) for name in order]
open("/tmp/merged-env.yaml", "w").write("\n".join(lines) + "\n")
print("Setting names: " + ", ".join(order))
PY
status=$?
if [ "$status" -ne 0 ]; then
  echo "Stopped before changing the service."
  exit "$status"
fi
unset KEY_ID KEY_SECRET
gcloud run services update "$SERVICE" \
  --region="$REGION" \
  --project=tourbhook-website \
  --env-vars-file=/tmp/merged-env.yaml \
  --quiet
rm -f /tmp/merged-env.yaml
echo RAZORPAY_READY
if [ "$MODE" = "test" ]; then
  echo "Test mode is on. Use card 4111 1111 1111 1111, any future expiry, and any CVV."
fi
