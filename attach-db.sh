#!/bin/bash
# Show the Cloud SQL databases and users by name.
# Passwords are not read from logs and are not written to a file.
# To set the database login, run set-db-login.sh.
set -u
gcloud config set project tourbhook-website
echo "=== databases ==="
gcloud sql databases list --instance=tourbhook-db --format="table(name)"
echo "=== users ==="
gcloud sql users list --instance=tourbhook-db --format="table(name,host)"
echo "Database login is not copied from logs. Run set-db-login.sh to attach the instance."
