---
title: Self-host Bitwarden Lite with PostgreSQL on an ARM64 VPS
description: Deploy the Bitwarden Lite password manager with Docker Compose, automate PostgreSQL and file backups with n8n and test a restore.
tags: [Self-hosting, Docker, PostgreSQL, Backups, Security]
keywords: ["password manager", "password vault", "vault recovery", "restore passwords"]
---

I wanted a password manager on my ARM64 VPS with a repeatable way to back up both the database and the files. I put Bitwarden Lite behind a reverse proxy, kept PostgreSQL on the Docker network and used n8n to run the backup.

Jump to the [backup scripts](#backup-flows) to create a bundle, [test a restore](#test-a-restore) or check the [workflow and run results](#workflow-and-result). The [companion repository](https://github.com/GreenH47/bitwarden-n8n-backup) contains the project files.

[Lite Deployment \| Bitwarden](https://bitwarden.com/help/install-and-deploy-lite/)

[Lightweight and flexible: Bitwarden lite self-host deployment is now generally available \| Bitwarden](https://bitwarden.com/blog/lightweight-and-flexible-bitwarden-lite-self-host-deployment/)

# Deployment layout [#recommended-architecture-secure-by-default]

- Public Internet → **Reverse proxy (TLS)** → Bitwarden Lite container
- PostgreSQL runs on a private Docker network with no published database port.
- Backups include a `pg_dump` export and the configuration and data from `/etc/bitwarden`. I use S3 for offsite storage.

# OS + network hardening baseline (VPS)

I used Ubuntu on ARM64 with Docker Compose, Nginx on the host and a certificate for the vault domain. Apply Ubuntu security updates and check that you can still reach the server by SSH. A release upgrade or kernel change is a separate maintenance job.

Keep port `7500` on loopback, leave `5432` unpublished and restrict administrative access to trusted sources. Check the image versions in [Bitwarden’s Lite deployment guide](https://bitwarden.com/help/install-and-deploy-lite/) before deploying. The pinned tags below record my lab setup.

These are the maintenance commands from my VPS. Review them individually. In particular, `do-release-upgrade` changes Ubuntu releases, and the HWE package here is for 24.04. Check the VPS provider’s kernel requirements first.

```shell fold="Show my Ubuntu upgrade and reboot commands"
sudo apt update
sudo apt upgrade

# If you want Ubuntu to also handle dependency changes (install/remove packages as required),

sudo apt full-upgrade

sudo do-release-upgrade

sudo apt autoremove --purge

# optional
sudo apt-get install --install-recommends linux-generic-hwe-24.04

sudo reboot
```

# Set up Bitwarden Lite [#setup-bitwarden-server]

## Project files [#files-tree]

Work as the host account that will run the backup. Start in a new project directory and keep the environment files private.

```shell
umask 077
mkdir -p /home/ubuntu/bitwarden
cd /home/ubuntu/bitwarden
mkdir -p backups bw_data/bitwarden bw_data/logs bw_data/pg
```

```shell
ubuntu@mainserver:~/bitwarden$ tree
.
├── backups
│   └── 
├── bw-backup.py
├── bw_data
│   ├── bitwarden
│   │   └── 
│   ├── logs
│   │   └── 
│   └── pg  
│       └── 
├── db.env
├── delete-old-files.py
├── docker-compose.yml
└── settings.env
```

## Docker Compose configuration [#yaml]

Save this as `docker-compose.yml`. The [health check](https://docs.docker.com/compose/how-tos/startup-order/) waits for PostgreSQL to accept TCP connections before starting the vault. The double dollar signs leave the variables for the container shell to expand.

```yaml
---

services:
  bitwarden:
    depends_on:
      db:
        condition: service_healthy
    env_file:
      - settings.env
    image: ghcr.io/bitwarden/lite:2026.1.0
    restart: always
    ports:
      - "127.0.0.1:7500:8080"
    volumes:
      - /home/ubuntu/bitwarden/bw_data/bitwarden:/etc/bitwarden
      - /home/ubuntu/bitwarden/bw_data/logs:/var/log/bitwarden

  # PostgreSQL Example
  db:
    env_file:
      - db.env
    image: postgres:18.1
    restart: always
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -h 127.0.0.1 -U "$${POSTGRES_USER}" -d "$${POSTGRES_DB}"']
      interval: 10s
      timeout: 5s
      retries: 12
    volumes:
      - /home/ubuntu/bitwarden/bw_data/pg:/var/lib/postgresql


```

## Environment files

Replace every placeholder. Use the same database name, user and generated password in both files. The hostname `db` comes from the Compose service name. Obtain the installation ID and key from [Bitwarden](https://bitwarden.com/host/). Store a protected copy of these files separately from the backup bundle.

```dotenv
# db.env
# database
POSTGRES_DB=bitwarden_vault
POSTGRES_USER=bitwarden
POSTGRES_PASSWORD=<generated-password>

# Hardening: create cluster with SCRAM auth (applies on first init only)
POSTGRES_INITDB_ARGS=--auth-host=scram-sha-256 --auth-local=scram-sha-256

```

```dotenv
# settings.env
# bitwarden
BW_DOMAIN=vault.example.com

BW_INSTALLATION_ID=<installation-id>
BW_INSTALLATION_KEY=<installation-key>

BW_DB_PROVIDER=postgresql
BW_DB_SERVER=db
BW_DB_DATABASE=bitwarden_vault
BW_DB_USERNAME=bitwarden
BW_DB_PASSWORD=<generated-password>

# After you’ve created your users, lock registration:
globalSettings__disableUserRegistration=true
```

This example closes registration. If you need to create the first account, restrict access to your own network during initial setup, temporarily enable registration, then close it again and recreate the Bitwarden container.

## Set file permissions [#setup-permission]

```shell
chmod 600 db.env settings.env
docker compose config --quiet
```

I tried two layouts. For the backup workflow, use the [host-owned directories and ACLs](#one-time-setup) below **instead of** these container-owned paths. Check numeric IDs first. The recursive changes in this first example were for fresh bind mounts.

```shell fold="Show the alternative container-owned layout"
sudo chown -R 1000:1000 /home/ubuntu/bitwarden/bw_data/bitwarden /home/ubuntu/bitwarden/bw_data/logs
sudo chmod -R u+rwX,go-rwx /home/ubuntu/bitwarden/bw_data/bitwarden /home/ubuntu/bitwarden/bw_data/logs

sudo chown -R 999:999 /home/ubuntu/bitwarden/bw_data/pg
sudo chmod -R u+rwX,go-rwx /home/ubuntu/bitwarden/bw_data/pg

```

Pull the images and start the services.

```shell
docker compose pull
docker compose up -d
docker compose ps
curl -I http://127.0.0.1:7500/
```

Look for a healthy `db`, a running `bitwarden` and an HTTP response from the loopback port. If the vault restarts, check `docker compose logs --tail 50 bitwarden` locally for permission or connection errors. Changing `db.env` won’t reset a password in an existing PostgreSQL data directory.

## Configure the reverse proxy [#setup-reverse-proxy]

I used `/etc/nginx/sites-enabled/<yourdomain>.conf` for the site configuration.

```nginx
# /etc/nginx/sites-enabled/<yourdomain>.conf
server {
    listen 80;
    listen [::]:80;
    server_name <yourdomain>;

    return 302 https://$server_name$request_uri;
}

server {

    # SSL configuration

    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    ssl_certificate         /home/ubuntu/ssl/cert.pem;
    ssl_certificate_key     /home/ubuntu/ssl/key.pem;

    server_name <yourdomain>;

    # prevent search indexing
    add_header X-Robots-Tag "noindex, nofollow, noarchive, nosnippet, noimageindex" always;

    # block bots explicitly
    location = /robots.txt {
        return 200 "User-agent: *\nDisallow: /\n";
        add_header Content-Type text/plain;
    }

  
	location / {
        proxy_pass http://127.0.0.1:7500;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}


```

Test the configuration before reloading Nginx.

```shell
sudo nginx -t && sudo systemctl reload nginx
```

# Storage and backup permissions [#bitwarden-lite--postgres-18-bind-mount--backups-host-folders--acl--n8n-friendly]

## Assumptions

- The project directory is `/home/ubuntu/bitwarden`.
- Host data dirs (bind mounts):

  - `/home/ubuntu/bitwarden/bw_data/bitwarden` → `/etc/bitwarden`
  - `/home/ubuntu/bitwarden/bw_data/logs` → `/var/log/bitwarden`
  - `/home/ubuntu/bitwarden/bw_data/pg` → `/var/lib/postgresql` (Postgres 18+)
- Users:

  - `ubuntu` = UID **1001**
  - `n8n` container runs as UID **1000**
- Postgres container user commonly uses UID/GID **999** (so the host `pg` directory must be writable by 999:999).

## One-time setup

Check the numeric identities on **your** host and images. These examples assume a fresh directory, standard Docker UID mapping and a host account with Compose access. Run `docker compose pull` first and run the last command from the n8n project directory.

```shell
id ubuntu
docker compose run --rm --no-deps --entrypoint id bitwarden
docker compose run --rm --no-deps --entrypoint id db postgres
# In the n8n project
docker compose exec n8n id
```

Confirm the actual service IDs if an entrypoint changes users at startup. Back in `/home/ubuntu/bitwarden`, substitute the verified IDs below. In my setup `ubuntu` was UID 1001. A shared numeric UID gives both processes the same host permissions, so I mount only the backup directory into n8n, read-only.

Install ACL tools

```shell
sudo apt-get update
sudo apt-get install -y acl

```

Create directories

```shell
mkdir -p /home/ubuntu/bitwarden/bw_data/bitwarden \
         /home/ubuntu/bitwarden/bw_data/logs \
         /home/ubuntu/bitwarden/bw_data/pg \
         /home/ubuntu/bitwarden/backups

```

Ownership and base permissions

I used the `docker` group for my host account. [Docker group members have root-level privileges](https://docs.docker.com/engine/install/linux-postinstall/). Only grant this to a trusted host operator.

```shell
# Bitwarden persisted state + logs owned by ubuntu
sudo chown -R ubuntu:ubuntu \
  /home/ubuntu/bitwarden/bw_data/bitwarden \
  /home/ubuntu/bitwarden/bw_data/logs \
  /home/ubuntu/bitwarden/backups

# Postgres data owned by container UID/GID (commonly 999:999)
sudo chown -R 999:999 /home/ubuntu/bitwarden/bw_data/pg

# Base perms (ACL will grant extra access)
sudo chmod 750 /home/ubuntu/bitwarden/bw_data/bitwarden \
               /home/ubuntu/bitwarden/bw_data/logs \
               /home/ubuntu/bitwarden/backups

sudo chmod 700 /home/ubuntu/bitwarden/bw_data/pg

# Allow running docker/compose without sudo (for ubuntu) log out/in to apply group change
sudo usermod -aG docker ubuntu 

```

These ACLs let UIDs 1000 and 1001 access Bitwarden state and logs. Check the actual Bitwarden process UID before granting it write access. The backup export needs read access for n8n. It doesn’t need write access to the host scripts.

```shell
# Existing files/dirs: allow both uid 1000 and 1001 read/write (plus traverse on dirs)
sudo setfacl -R -m u:1000:rwX,u:1001:rwX \
  /home/ubuntu/bitwarden/bw_data/bitwarden \
  /home/ubuntu/bitwarden/bw_data/logs

# Default ACL (inherit for new files/dirs created under these folders)
sudo setfacl -R -d -m u:1000:rwX,u:1001:rwX \
  /home/ubuntu/bitwarden/bw_data/bitwarden \
  /home/ubuntu/bitwarden/bw_data/logs

# ACLs for backups folder
sudo setfacl -m u:1000:r-x,u:1001:rwx /home/ubuntu/bitwarden/backups
sudo setfacl -d -m u:1000:r--,u:1001:rwx /home/ubuntu/bitwarden/backups

```

Save the [Python scripts](#backup-flows) before setting their permissions. Run them on the host as `ubuntu`. My original setup also allowed UID 1000 to execute the scripts. Skip those optional ACLs when n8n only reads the bundles.

```shell
chmod +x /home/ubuntu/bitwarden/bw-backup.py
chmod +x /home/ubuntu/bitwarden/delete-old-files.py

# Allow both uid 1000 and 1001 to execute the scripts
# sudo setfacl -m u:1000:r-x,u:1001:rwx /home/ubuntu/bitwarden/bw-backup.py

# sudo setfacl -m u:1000:r-x,u:1001:rwx /home/ubuntu/bitwarden/delete-old-files.py

```

Return to [starting the stack](#setup-permission) after the permissions are ready.

## Backup workflow [#backup-flows]

### Back up PostgreSQL and Bitwarden files [#backup-for-database-and-bitwarden-data]

Save the two Python scripts in the project directory. Run them on the **host**, for example through an SSH step in n8n. The read-only mount is for collecting output. It doesn’t give n8n access to Docker.

Use one UTC timestamp per run. For a consistent recovery point, schedule a maintenance window and pause vault writes while the script dumps PostgreSQL and then archives the files. Leave the database running. Resume the vault even if the backup fails.

Pass a UTC timestamp to the script to identify the backup run. The example uses a fixed timestamp. For a scheduled run, generate a fresh one with `date -u +%Y%m%dT%H%M%SZ`.

```shell
python3 /home/ubuntu/bitwarden/bw-backup.py 20260124T020000Z
```

Only upload after a zero exit status and a successful JSON result. The two files are `backups/<timestamp>.tar.gz` and its `.sha256` sidecar. The archive contains secrets and is compressed without encryption. Protect both local and offsite storage.

```python fold="Show bw-backup.py"
#!/usr/bin/env python3
"""
/home/ubuntu/bitwarden/bw-backup.py

Usage:
  python3 /home/ubuntu/bitwarden/bw-backup.py 20260124T020000Z

Output (stdout):
  {"status":"success","message":"..."}  OR  {"status":"failure","message":"..."}
"""

from __future__ import annotations

import gzip
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
from datetime import datetime, timezone
from pathlib import Path


# =========================
# CONFIG (edit these paths)
# =========================
STACK_DIR = Path("/home/ubuntu/bitwarden")                 # docker compose project directory
BACKUP_BASE = STACK_DIR / "backups"                        # must exist
BW_ETC_HOST = STACK_DIR / "bw_data" / "bitwarden"          # persisted BW state (bind mount)
DB_SERVICE = "db"                                          # docker compose service name for postgres
COMPOSE_CMD = ["docker", "compose"]                        # or ["docker","compose","-f","compose.yml"]


DATETIME_RE = re.compile(r"^\d{8}T\d{6}Z$")  # e.g. 20260124T020000Z


def format_bytes(n: int) -> str:
    units = ["B", "KB", "MB", "GB", "TB"]
    size = float(n)
    for u in units:
        if size < 1024.0 or u == units[-1]:
            return f"{size:.1f} {u}" if u != "B" else f"{int(size)} {u}"
        size /= 1024.0
    return f"{n} B"


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def fail(msg: str, cleanup_paths: list[Path] | None = None, exit_code: int = 1) -> None:
    # Best-effort cleanup (no extra stdout)
    if cleanup_paths:
        for p in cleanup_paths:
            try:
                if p.is_dir():
                    shutil.rmtree(p)
                elif p.exists():
                    p.unlink()
            except Exception:
                pass

    print(json.dumps({"status": "failure", "message": msg}, ensure_ascii=False))
    raise SystemExit(exit_code)


def run_capture(cmd: list[str], cwd: Path, desc: str, timeout: int = 60) -> str:
    try:
        r = subprocess.run(
            cmd,
            cwd=str(cwd),
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )
    except FileNotFoundError:
        fail(f"{desc}: command not found: {cmd[0]}")
    except subprocess.TimeoutExpired:
        fail(f"{desc}: timed out running: {' '.join(cmd)}")

    if r.returncode != 0:
        err = (r.stderr or r.stdout or "").strip()
        fail(f"{desc}: failed (exit {r.returncode}). {err[:4000]}")
    return (r.stdout or "").strip()


def tar_dir_contents(src_dir: Path, out_tgz: Path) -> None:
    # Equivalent to: tar -C "${src_dir}" -czf "${out_tgz}" .
    def abort(error: OSError) -> None:
        raise error

    if not any(src_dir.iterdir()):
        fail("Empty Bitwarden directory. Check the bind mount.")
    with tarfile.open(out_tgz, mode="w:gz") as tf:
        for root, dirs, files in os.walk(src_dir, onerror=abort):
            root_p = Path(root)
            rel_root = root_p.relative_to(src_dir)

            # Add directories (to preserve empty dirs)
            for d in dirs:
                d_path = root_p / d
                arcname = (rel_root / d).as_posix()
                ti = tf.gettarinfo(str(d_path), arcname=arcname)
                tf.addfile(ti)

            # Add files
            for f in files:
                f_path = root_p / f
                arcname = (rel_root / f).as_posix()
                tf.add(str(f_path), arcname=arcname, recursive=False)


def stream_pg_dump_to_gzip(sql_gz: Path, cwd: Path, db_service: str) -> None:
    # Stream pg_dump output from container -> gzip file on host, without printing to stdout.
    dump_cmd = COMPOSE_CMD + [
        "exec", "-T", db_service, "sh", "-lc",
        (
            'set -e; '
            'export PGPASSWORD="${POSTGRES_PASSWORD:-}"; '
            'pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" '
            '--no-owner --no-privileges --format=plain'
        ),
    ]

    try:
        p = subprocess.Popen(
            dump_cmd,
            cwd=str(cwd),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
    except FileNotFoundError:
        fail("Postgres dump: docker command not found. Is Docker installed and in PATH?")

    assert p.stdout is not None
    assert p.stderr is not None

    try:
        with gzip.open(sql_gz, "wb", compresslevel=9) as gz:
            for chunk in iter(lambda: p.stdout.read(1024 * 1024), b""):
                gz.write(chunk)

        rc = p.wait()
        stderr = p.stderr.read().decode(errors="replace").strip()
        if rc != 0:
            fail(f"Postgres dump: pg_dump failed (exit {rc}). {stderr[:4000]}")
    finally:
        try:
            p.kill()
        except Exception:
            pass


def main() -> None:
    if len(sys.argv) != 2:
        fail("Usage: bw-backup.py <datetime> (e.g. 20260124T020000Z)")

    dt = sys.argv[1].strip()

    # Validate DATETIME strictly
    if not DATETIME_RE.fullmatch(dt):
        fail("Invalid datetime format. Expected YYYYMMDDTHHMMSSZ (e.g. 20260124T020000Z).")
    if "/" in dt or ".." in dt:
        fail("Invalid datetime input: must not contain '/' or '..'.")

    # Validate required paths
    if not STACK_DIR.is_dir():
        fail(f"STACK_DIR not found: {STACK_DIR}")
    if not BACKUP_BASE.is_dir():
        fail(f"BACKUP_BASE does not exist: {BACKUP_BASE} (create it first)")
    if not BW_ETC_HOST.is_dir():
        fail(f"Bitwarden data directory not found: {BW_ETC_HOST} (check bind mount path)")

    out_dir = BACKUP_BASE / dt
    bundle_tgz = BACKUP_BASE / f"{dt}.tar.gz"
    bundle_sha = Path(str(bundle_tgz) + ".sha256")

    # Keep earlier runs intact, including incomplete ones.
    cleanup_targets = [out_dir]
    if any(os.path.lexists(path) for path in (out_dir, bundle_tgz, bundle_sha)):
        fail("Timestamp already used. Inspect the existing run and choose a new timestamp.")

    out_dir.mkdir(mode=0o700)

    # Basic docker sanity check
    run_capture(COMPOSE_CMD + ["version"], cwd=STACK_DIR, desc="Docker Compose")

    # Ensure db service is reachable and ready
    run_capture(
        COMPOSE_CMD + ["exec", "-T", DB_SERVICE, "sh", "-lc", 'pg_isready -q -U "$POSTGRES_USER" -d "$POSTGRES_DB"'],
        cwd=STACK_DIR,
        desc=f"Database healthcheck (service '{DB_SERVICE}')",
        timeout=30,
    )

    # Read DB/user from container env
    db_name = run_capture(
        COMPOSE_CMD + ["exec", "-T", DB_SERVICE, "sh", "-lc", 'printf "%s" "${POSTGRES_DB:-}"'],
        cwd=STACK_DIR,
        desc="Read POSTGRES_DB from container",
        timeout=30,
    )
    db_user = run_capture(
        COMPOSE_CMD + ["exec", "-T", DB_SERVICE, "sh", "-lc", 'printf "%s" "${POSTGRES_USER:-}"'],
        cwd=STACK_DIR,
        desc="Read POSTGRES_USER from container",
        timeout=30,
    )

    if not db_name or not db_user:
        fail("POSTGRES_DB / POSTGRES_USER not found in db container environment. Check db.env.", cleanup_paths=cleanup_targets)

    # meta.txt
    meta = out_dir / "meta.txt"
    created_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    meta_contents = (
        f"backup_datetime={dt}\n"
        f"created_utc={created_utc}\n"
        f"stack_dir={STACK_DIR}\n"
        f"compose_project_dir={STACK_DIR}\n"
        f"POSTGRES_DB={db_name}\n"
        f"POSTGRES_USER={db_user}\n"
    )
    meta.write_text(meta_contents, encoding="utf-8")
    os.chmod(meta, 0o640)

    # 1) Postgres dump -> sql.gz
    sql_gz = out_dir / f"bitwarden-{dt}.sql.gz"
    stream_pg_dump_to_gzip(sql_gz, cwd=STACK_DIR, db_service=DB_SERVICE)
    os.chmod(sql_gz, 0o640)

    # 2) Archive BW persisted state -> tar.gz
    etc_tgz = out_dir / f"etc-bitwarden-{dt}.tar.gz"
    tar_dir_contents(BW_ETC_HOST, etc_tgz)
    os.chmod(etc_tgz, 0o640)

    # 3) Checksums for artifacts
    sums_txt = out_dir / "sha256sums.txt"
    sums_txt.write_text(
        f"{sha256_file(sql_gz)}  {sql_gz.name}\n"
        f"{sha256_file(etc_tgz)}  {etc_tgz.name}\n",
        encoding="utf-8",
    )
    os.chmod(sums_txt, 0o640)

    # 4) Bundle the whole folder into a single tar.gz
    with tarfile.open(bundle_tgz, mode="x:gz") as tf:
        tf.add(str(out_dir), arcname=dt)

    os.chmod(bundle_tgz, 0o640)

    bundle_hash = sha256_file(bundle_tgz)
    with bundle_sha.open("x", encoding="utf-8") as checksum:
        checksum.write(f"{bundle_hash}  {bundle_tgz.name}\n")
    os.chmod(bundle_sha, 0o640)

    # Delete the temp folder after bundling
    shutil.rmtree(out_dir)

    # Success JSON (only two keys)
    size_bytes = bundle_tgz.stat().st_size
    print(json.dumps({"status": "success", "message": f"Bundle size: {format_bytes(size_bytes)}"}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:
        # Catch-all: human readable failure
        print(json.dumps({"status": "failure", "message": f"Unexpected error: {e}"}, ensure_ascii=False))
        raise SystemExit(1)

```

### Test a restore

Start with a copy downloaded from offsite storage. Compare its checksum with a value kept independently of the download. On an **isolated recovery host**, put the matching archive and checksum in an empty working directory. Substitute the timestamp you downloaded. Run in Bash and stop on any error.

```bash
set -euo pipefail
umask 077
stamp=20260124T020000Z
sha256sum -c "$stamp.tar.gz.sha256"
tar -xzf "$stamp.tar.gz"
cd "$stamp"
sha256sum -c sha256sums.txt
gzip -t "bitwarden-$stamp.sql.gz"
tar -tzf "etc-bitwarden-$stamp.tar.gz" | sed -n '1,10p'
```

Both inner checksums should report `OK`. The SQL file is a [plain PostgreSQL dump](https://www.postgresql.org/docs/current/backup-dump.html). Use `psql` to load it into a **new, empty test database**. Point the PostgreSQL client at a disposable server and use the intended vault role as database owner. Check the connection before importing anything.

```bash
psql -X -d vault_restore -c '\conninfo'
gzip -dc "bitwarden-$stamp.sql.gz" | psql -X -v ON_ERROR_STOP=1 -d vault_restore
mkdir restored-state
tar -xzf "etc-bitwarden-$stamp.tar.gz" -C restored-state
```

Mount `restored-state` at `/etc/bitwarden` in an isolated copy of the same Lite version. Set the test database host, database name and credentials in its separate environment file. Keep production endpoints and outbound email disconnected. Check that you can sign in, unlock the test vault and open a known attachment. Record the timestamp of the last successful test before retiring older backups.

### Review backups older than 30 days [#delete-files-and-folder-older-than-30-days]

Preview the files selected by the retention rule. The UTC timestamp sets the reference time. The script looks for an archive and its matching checksum, skips symlinks and keeps the newest pair by filename. Both files must be at least 30 days old by modification time. Inspect incomplete runs separately.

```shell
DAYS=30 DRY_RUN=1 python3 /home/ubuntu/bitwarden/delete-old-files.py 20260124T020000Z
```

Deletion requires `DRY_RUN=0`. Enable it only after reviewing the targets and confirming a recent offsite restore. Schedule cleanup separately so it never overlaps a backup or upload.

```python fold="Show delete-old-files.py"
#!/usr/bin/env python3
"""
/home/ubuntu/bitwarden/delete-old-files.py

Preview complete backup pairs at least N days old relative to the supplied UTC time.
Keep the newest complete pair. Set DRY_RUN=0 to delete the previewed files.

Usage:
  python3 /home/ubuntu/bitwarden/delete-old-files.py 20260124T020000Z

Environment overrides (optional):
  DAYS=30        Number of days to keep (default from DEFAULT_DAYS_TO_KEEP)
  DRY_RUN=1      Only print what would be deleted (default from DEFAULT_DRY_RUN)

Explicit dry run:
    DAYS=30 DRY_RUN=1 python3 /home/ubuntu/bitwarden/delete-old-files.py 20260124T020000Z

Output:
  Prints ONE human-readable summary line to stdout (so n8n can use {{$json.stdout}} directly).
  Exit code 0 = success, non-zero = failure.
"""

from __future__ import annotations

import os
import re
import shutil
import sys
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path


# =========================
# CONFIG (edit these)
# =========================
BACKUP_BASE = Path("/home/ubuntu/bitwarden/backups")
DEFAULT_DAYS_TO_KEEP = 30
DEFAULT_DRY_RUN = True
# =========================

DATETIME_RE = re.compile(r"^\d{8}T\d{6}Z$")  # YYYYMMDDTHHMMSSZ


def fmt_bytes(n: int) -> str:
    units = ["B", "KB", "MB", "GB", "TB"]
    size = float(n)
    for u in units:
        if size < 1024.0 or u == units[-1]:
            return f"{size:.1f} {u}" if u != "B" else f"{int(size)} {u}"
        size /= 1024.0
    return f"{n} B"


def parse_ref_datetime(dt_str: str) -> datetime:
    # dt_str: YYYYMMDDTHHMMSSZ -> aware datetime UTC
    # Example: 20260124T020000Z
    year = int(dt_str[0:4])
    month = int(dt_str[4:6])
    day = int(dt_str[6:8])
    hour = int(dt_str[9:11])
    minute = int(dt_str[11:13])
    second = int(dt_str[13:15])
    return datetime(year, month, day, hour, minute, second, tzinfo=timezone.utc)


def get_env_int(name: str, default: int) -> int:
    v = os.getenv(name)
    if v is None or v == "":
        return default
    if not v.isdigit():
        raise ValueError(f"{name} must be an integer (got '{v}')")
    return int(v)


def get_env_bool(name: str, default: bool) -> bool:
    v = os.getenv(name)
    if v is None or v == "":
        return default
    if v.strip() not in ("0", "1"):
        raise ValueError(f"{name} must be 1 (preview) or 0 (delete)")
    return v.strip() == "1"


def safe_top_level_children(base: Path) -> list[Path]:
    # Equivalent to: find base -mindepth 1 -maxdepth 1
    return [p for p in base.iterdir()]


def dir_size_bytes(p: Path) -> int:
    # Best-effort size calculation for reporting only
    if p.is_symlink():
        return 0
    if p.is_file():
        try:
            return p.stat().st_size
        except Exception:
            return 0
    total = 0
    if p.is_dir():
        for root, _, files in os.walk(p):
            for f in files:
                fp = Path(root) / f
                try:
                    if not fp.is_symlink():
                        total += fp.stat().st_size
                except Exception:
                    pass
    return total


@dataclass
class Result:
    deleted: list[Path]
    would_delete: list[Path]
    reclaimed_bytes: int
    cutoff_iso: str
    ref_iso: str


def run(ref_dt: datetime, days_to_keep: int, dry_run: bool) -> Result:
    if not BACKUP_BASE.is_dir():
        raise FileNotFoundError(f"Backup base does not exist: {BACKUP_BASE}")

    cutoff_dt = ref_dt - timedelta(days=days_to_keep)
    # Match bash logic: delete items with mtime <= cutoff
    cutoff_epoch = cutoff_dt.timestamp()

    pairs = []
    for p in sorted(safe_top_level_children(BACKUP_BASE)):
        if not re.fullmatch(r"[0-9]{8}T[0-9]{6}Z\.tar\.gz", p.name):
            continue
        pair = (p, p.with_name(p.name + ".sha256"))
        if all(not path.is_symlink() and path.is_file() for path in pair):
            pairs.append(pair)

    # Preserve the newest pair even if every backup is past the cutoff.
    targets: list[Path] = []
    for pair in pairs[:-1]:
        if all(path.lstat().st_mtime <= cutoff_epoch for path in pair):
            targets.extend(pair)

    reclaimed = 0
    deleted: list[Path] = []
    would_delete: list[Path] = []

    for p in sorted(targets, key=lambda x: x.name):
        # Safety: refuse anything outside BACKUP_BASE
        try:
            p.resolve().relative_to(BACKUP_BASE.resolve())
        except Exception:
            raise RuntimeError(f"Safety stop: refusing to delete outside {BACKUP_BASE}: {p}")

        reclaimed += dir_size_bytes(p)

        if dry_run:
            would_delete.append(p)
            continue

        # Delete
        try:
            if p.is_symlink() or not p.is_file():
                raise RuntimeError(f"Target changed during cleanup: {p}")
            p.unlink()
            deleted.append(p)
        except Exception as e:
            raise RuntimeError(f"Failed deleting '{p}': {e}")

    return Result(
        deleted=deleted,
        would_delete=would_delete,
        reclaimed_bytes=reclaimed,
        cutoff_iso=cutoff_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
        ref_iso=ref_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
    )


def main() -> int:
    if len(sys.argv) != 2:
        print("FAILURE: Usage: delete-old-files.py <datetime like 20260124T020000Z>")
        return 2

    dt_str = sys.argv[1].strip()
    if not DATETIME_RE.fullmatch(dt_str) or "/" in dt_str or ".." in dt_str:
        print("FAILURE: datetime must match YYYYMMDDTHHMMSSZ (e.g. 20260124T020000Z)")
        return 2

    try:
        days = get_env_int("DAYS", DEFAULT_DAYS_TO_KEEP)
        dry_run = get_env_bool("DRY_RUN", DEFAULT_DRY_RUN)
        ref_dt = parse_ref_datetime(dt_str)
        if days < 1 or ref_dt > datetime.now(timezone.utc):
            raise ValueError("Use DAYS >= 1 and a reference time no later than now")
    except Exception as e:
        print(f"FAILURE: {e}")
        return 2

    try:
        r = run(ref_dt=ref_dt, days_to_keep=days, dry_run=dry_run)
    except Exception as e:
        print(f"FAILURE: {e}")
        return 1

    if dry_run:
        if not r.would_delete:
            print(
                f"SUCCESS (DRY_RUN): Nothing to delete in {BACKUP_BASE}. "
                f"Keeping last {days} day(s); cutoff <= {r.cutoff_iso} (ref {r.ref_iso})."
            )
            return 0
        items = ", ".join(p.name for p in r.would_delete)
        print(
            f"SUCCESS (DRY_RUN): Would delete {len(r.would_delete)} item(s) from {BACKUP_BASE} "
            f"with mtime <= {r.cutoff_iso} (ref {r.ref_iso}). "
            f"Estimated reclaim: {fmt_bytes(r.reclaimed_bytes)}. Targets: {items}"
        )
        return 0

    if not r.deleted:
        print(
            f"SUCCESS: Nothing to delete in {BACKUP_BASE}. "
            f"Keeping last {days} day(s); cutoff <= {r.cutoff_iso} (ref {r.ref_iso})."
        )
        return 0

    items = ", ".join(p.name for p in r.deleted)
    print(
        f"SUCCESS: Deleted {len(r.deleted)} item(s) from {BACKUP_BASE} "
        f"with mtime <= {r.cutoff_iso} (ref {r.ref_iso}). "
        f"Reclaimed approx {fmt_bytes(r.reclaimed_bytes)}. Deleted: {items}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

```

## n8n workflow

[Open the workflow in n8n](https://creators.n8n.io/workflows/12980)

### Setup

1. Mount the backup directory under `/home/node/.n8n-files` as read-only.

```yaml
services:
  n8n:
    env_file:
      - n8n.env
    volumes:
      - /home/ubuntu/n8n.webhook/data/n8n:/home/node/.n8n
      - /home/ubuntu/bitwarden/backups:/home/node/.n8n-files/bitwarden-backups:ro
```

2. Allow the [custom mount path](https://docs.n8n.io/hosting/configuration/environment-variables/security/) inside the container. Keep other paths your workflows need in the semicolon-separated list. My second path, `/data/bitwarden-backups`, is only needed with a separate mount there.

```dotenv
# n8n.env
N8N_RESTRICT_FILE_ACCESS_TO=/home/node/.n8n-files;/data/bitwarden-backups

```

3. Recreate the n8n service from its project directory. Use the full stack restart below during a maintenance window, or `docker compose up -d n8n` to update just n8n.

```shell
docker compose down
docker compose up -d
```

### Workflow and result

Import the workflow, update the paths and credentials, and check the execution output against the files created by the backup run.

Pass the same UTC timestamp to the host job and both upload steps. Confirm that the archive and checksum arrive in S3. On a failed run, stop the workflow before retention and inspect the host job log.

[Exporting and importing workflows \| n8n Docs](https://docs.n8n.io/courses/level-one/chapter-6/)  

![Bitwarden Lite 1769339421319|649x231](https://s3.greenhuang.com/docs/Bitwarden-Lite-1769339421319.png)

![Bitwarden Lite 1769339731970|548x302](https://s3.greenhuang.com/docs/Bitwarden-Lite-1769339731970.png)

![Bitwarden Lite 1769339593421](https://s3.greenhuang.com/docs/Bitwarden-Lite-1769339593421.png)

## Further reading

- [Installing Bitwarden Lite on a Synology NAS](https://mariushosting.com/how-to-install-bitwarden-lite-on-your-synology-nas/)

