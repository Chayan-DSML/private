#!/bin/bash
# Map the bare domain tourbhook.com onto the same Cloud Run service as
# www.tourbhook.com. Custom domains are allowed in us-central1.
# This prints the DNS records. Add those records where tourbhook.com is
# managed. The site cannot create them from the repository.
set -u
gcloud config set project tourbhook-website
gcloud beta run domain-mappings create \
  --service=tourbhook \
  --domain=tourbhook.com \
  --region=us-central1 \
  --project=tourbhook-website || true
echo "=== DNS records for tourbhook.com ==="
gcloud beta run domain-mappings describe tourbhook.com \
  --region=us-central1 \
  --project=tourbhook-website \
  --format="yaml(status.resourceRecords)"
echo "MAP_APEX_FINISHED"
