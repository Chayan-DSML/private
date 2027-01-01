#!/bin/bash
# Check the email settings on the live service, and attach them if they are
# missing or do not sign in. subscribeBhook cannot take payments without them.
# The password is typed in this terminal and is not printed.
set -u
trap 'rm -f /tmp/merged-env.yaml' EXIT
python3 - 3</dev/tty << 'PY'
import getpass, json, os, smtplib, subprocess, sys

project = "--project=tourbhook-website"
region = "--region=us-central1"
tty = os.fdopen(3)

def ask(prompt):
    print(prompt, end="", flush=True)
    return tty.readline().strip()

def sign_in(settings):
    host = settings.get("SMTP_HOST") or "smtp.gmail.com"
    port = int(settings.get("SMTP_PORT") or 587)
    server = (smtplib.SMTP_SSL if port == 465 else smtplib.SMTP)(host, port, timeout=20)
    with server:
        if port != 465 and settings.get("SMTP_IGNORE_TLS") != "true":
            server.starttls()
        server.login(settings["SMTP_USER"], settings["SMTP_PASS"])

def works(settings):
    try:
        sign_in(settings)
        return True
    except Exception as error:
        print("Email sign-in failed: " + type(error).__name__)
        return False

desc = json.loads(subprocess.check_output([
    "gcloud", "run", "services", "describe", "tourbhook", region, project, "--format=json",
]))
env = desc["spec"]["template"]["spec"]["containers"][0].get("env") or []
if any("value" not in item for item in env):
    sys.exit("The service uses secret references. Nothing was changed.")
merged = {item["name"]: item["value"] for item in env}

if merged.get("SMTP_USER") and merged.get("SMTP_PASS") and works(merged):
    print("SMTP_READY Email is already set up. Nothing was changed.")
    sys.exit(0)

user = ask("Gmail address that sends the codes: ")
password = getpass.getpass("Gmail App Password (hidden): ").replace(" ", "")
if "@" not in user or not password:
    sys.exit("Both are needed. Nothing was changed.")
merged.update({"SMTP_HOST": "smtp.gmail.com", "SMTP_PORT": "587", "SMTP_USER": user, "SMTP_PASS": password})
merged.pop("SMTP_FROM", None)
if not works(merged):
    sys.exit("Nothing was changed.")

with open("/tmp/merged-env.yaml", "w") as handle:
    handle.write("".join(name + ": " + json.dumps(value) + "\n" for name, value in merged.items()))
subprocess.check_call([
    "gcloud", "run", "services", "update", "tourbhook", region, project,
    "--env-vars-file=/tmp/merged-env.yaml", "--quiet",
])
print("SMTP_READY")
PY
