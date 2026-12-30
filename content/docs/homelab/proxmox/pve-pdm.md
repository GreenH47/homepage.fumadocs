---
title: Monitor Proxmox VE from Datacenter Manager with a read-only token
description: Grant permissions to the user and API token, test the metrics endpoint and register the Proxmox VE remote.
tags: [Proxmox]
keywords: ["pdm", "proxmox monitoring"]
---

After rebuilding my second Proxmox VE host, I could see its name and version in Proxmox Datacenter Manager. Both DNS names resolved, and PDM showed **Trusted** beside each address. One field still said **Last successful metric collection — Never**.

Under **Connection**, PDM showed this error.

```text
Permission check failed (/, Sys.Audit)
```

I had been looking at the certificate fingerprints. The clue I missed was the slash inside the parentheses. Proxmox VE checks for `Sys.Audit` at the **root of its permission tree** when PDM requests metrics. A grant limited to `/nodes/pve02` misses that check, even on a standalone host.

Here's how to connect the host with a dedicated read-only API token and test the exact permission that failed.

## Choose one management endpoint

I run two standalone Proxmox VE (PVE) hosts and use Proxmox Datacenter Manager (PDM) to monitor them from one place. My second host, `pve02`, runs PVE 9.3.1 and has separate management and storage interfaces.

I've used example DNS names below. Replace them with your own.

| Name | Purpose |
| --- | --- |
| `pdm01` | Runs Proxmox Datacenter Manager |
| `pve02.infra.example.com` | PVE web interface and API on TCP 8006 |
| `pve02-stor.infra.example.com` | Dedicated storage traffic |

I initially entered both PVE addresses in PDM. That gave me two endpoints to review for a single machine. I keep just the management address in PDM and leave the storage DNS record in place for backups and transfers.

On **PDM01**, check that the management name resolves to the expected IP and that HTTPS works from the machine collecting the metrics. A successful ping from your laptop only tests your laptop's network path.

```bash
getent ahostsv4 pve02.infra.example.com
curl --silent --show-error --output /dev/null --write-out 'HTTP %{http_code}\n' \
  https://pve02.infra.example.com:8006/
```

My internal DNS records live in Windows AD DNS, and I use Let's Encrypt with Cloudflare DNS-01 for the certificate. With a trusted certificate covering the management name, expect HTTP 200. If you use Proxmox's default self-signed certificate, curl may report a trust error. In that case, use the fingerprint procedure below and skip the authenticated curl test unless you've configured curl to trust the issuing CA.

## Create the API token on PVE02

Run these commands as root on **PVE02**. The host receiving the API request owns the account and decides which data it can return.

```bash
pveum user add svc-pdm@pve --comment "Read-only monitoring from PDM01"
pveum user token add svc-pdm@pve pdm01 --privsep 1
```

This creates a local Proxmox account without setting a login password. Save the returned `value` in a password manager immediately. Proxmox displays the secret only once.

Keep these three values distinct when filling in the PDM form.

| Item | Value |
| --- | --- |
| Parent user | `svc-pdm@pve` |
| Full token ID | `svc-pdm@pve!pdm01` |
| Token secret | The generated `value` |

## Grant read-only access to both identities

With privilege separation enabled, the token can use only the permissions that **both the user and the token** have. When I first created a token under `root@pam`, I overlooked the token's own permission list. It was empty.

On **PVE02**, grant the built-in `PVEAuditor` role at `/` to both identities. Propagation extends read access to the resources below that path, including guests and storage.

```bash
pveum acl modify / --users svc-pdm@pve --roles PVEAuditor --propagate 1
pveum acl modify / --tokens 'svc-pdm@pve!pdm01' --roles PVEAuditor --propagate 1
```

The single quotes protect the exclamation mark in interactive Bash. This role allows broad read-only visibility across the host. It doesn't let PDM start, stop or delete a VM.

Check what the token can actually do.

```bash
pveum user token permissions svc-pdm@pve pdm01 --path /
```

Look for `Sys.Audit` on `/`. If it's missing, check both entries under **Datacenter → Permissions** on PVE02 before continuing.

## Test the metrics API directly

This is the check I wish I'd run first. It uses the same metrics endpoint that PDM calls, so you can test the new token while your existing remote is still configured.

Run this block in **Bash on PDM01** with the management hostname you verified earlier. Paste only the secret at the hidden prompt. The shell passes the authorization header to curl through standard input, keeping the secret out of the command line and shell history.

```bash
(
  read -rsp 'PVE token secret: ' secret
  printf '\n'
  printf 'Authorization: PVEAPIToken=svc-pdm@pve!pdm01=%s\n' "$secret" |
    curl --silent --show-error --max-time 30 --header @- \
      --output /dev/null --write-out 'HTTP %{http_code}\n' \
      https://pve02.infra.example.com:8006/api2/json/cluster/metrics/export
)
```

| Result | What to check |
| --- | --- |
| HTTP 200 | PVE accepted the token and allowed the metrics request. |
| HTTP 401 | Check the full token ID, secret, expiry and account status. |
| HTTP 403 | Check the token's effective permissions at `/` on PVE02. |
| Certificate error | Check the endpoint name, certificate chain and trust store on PDM01. |

## Add or update the PVE remote in PDM

In **PDM → Remotes → Configuration**, choose **Add → New Proxmox VE Remote**. If the host is already listed, select it and choose **Edit** to keep the existing remote ID.

For a new remote, choose the option to use an existing API token. Enter the following values as you go through the form.

| Field | Example |
| --- | --- |
| Remote ID | `PVE02` |
| Endpoint | `pve02.infra.example.com:8006` |
| User/Token | `svc-pdm@pve!pdm01` |
| Password/Secret | The API token secret |
| Web UI URL | `https://pve02.infra.example.com:8006` |
| Enable | Checked |

The **Endpoint** is where PDM sends API requests. **Web UI URL** controls the link you open in a browser. Changing the browser link alone leaves the API connection unchanged.

If the form says `authid: 'root@pam' is not an API token`, check the **User/Token** field. In existing-token mode, PDM needs the entire ID, including the exclamation mark and token name.

### What to do with the fingerprint

- **Trusted certificate.** Verify that the endpoint belongs to the intended host. If PDM still has an old fingerprint pinned, use **Check Certificate** to clear the pin and rely on the system trust store. Future trusted ACME renewals can then proceed automatically.
- **Self-signed certificate.** Compare the SHA-256 fingerprint with the one shown under **PVE02 → System → Certificates** through an independently trusted connection. Pin it only after it matches.

Clearing a fingerprint can't grant `Sys.Audit`. The certificate identifies the server, while the token determines what PDM can read.

## Confirm a fresh collection

Save the remote. PDM collects metrics every 10 minutes by default, so the previous error can stay on screen for a while. To check sooner, use an authenticated PDM client session on **PDM01** and the exact remote ID you saved.

```bash
proxmox-datacenter-manager-client metric-collection trigger --remote PVE02
proxmox-datacenter-manager-client metric-collection status
```

Give the collection time to finish, then reopen **PVE02 → Connection** in PDM. The check that matters is a **new successful collection timestamp**. If the direct API test returned 200 but PDM still reports a fresh 403, compare the saved endpoint and token ID with the ones you tested.

Once collection succeeds, retire any old token you created solely for this remote. In my setup the old ID was `root@pam!pdm01`. Only run this on **PVE02** if that exact token is yours and no other integration uses it.

```bash
pveum user token delete root@pam pdm01
```

For a second standalone host, repeat the setup there with a different remote ID and a fresh secret. That way, rotating one host's credentials leaves the other host's monitoring intact.

## References

- [Proxmox VE user management and API token permissions](https://github.com/proxmox/pve-docs/blob/master/pveum.adoc)
- [Proxmox Datacenter Manager remotes and certificate verification](https://pdm.proxmox.com/docs/remotes.html)
- [Proxmox Datacenter Manager command reference](https://pdm.proxmox.com/docs/command-syntax.html)
