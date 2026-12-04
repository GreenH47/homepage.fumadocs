---
title: Configure Trusted HTTPS and Port 443 for Proxmox VE Using Native ACME
description: Configure Let's Encrypt SSL certificates using the native Proxmox ACME integration and Cloudflare DNS validation, and access the Proxmox web interface through standard HTTPS port 443 without deploying an additional reverse proxy.
---
[Proxmox Let's Encrypt ACME Certificate Setup Guide \| Proxmox Pulse](https://proxmoxpulse.com/articles/proxmox-lets-encrypt-acme-certificate/)  
[Medium](https://medium.com/@gudshuis/38-ssl-cert-lets-encrypt-for-proxmox-server-master-with-cloudflare-plugin-70110cd856de)  


By default, Proxmox VE provides its web management interface over HTTPS port 8006 using a certificate signed by its internal Certificate Authority (CA).

As this CA is not trusted by most browsers, users will encounter a certificate security warning when accessing the web interface.

In addition, the default port requires users to explicitly specify port 8006 in the URL.

This guide demonstrates how to resolve both issues using:

- Native Proxmox ACME certificate management.
- Let's Encrypt trusted SSL/TLS certificates.
- Cloudflare DNS-01 challenge validation.
- Internal DNS resolution.
- Linux iptables port redirection.

This approach does not require an additional reverse proxy, virtual machine, container, or public-facing web service.


## Environment

The following configuration is used in my homelab:

| Component             | Configuration              |
| --------------------- | -------------------------- |
| Hypervisor            | Proxmox VE                 |
| Node                  | PVE02                      |
| Management IP         | 192.168.0.120              |
| Internal domain       | infra.greenhuang.com       |
| Internal FQDN         | pve02.infra.greenhuang.com |
| Internal DNS          | Windows Server DNS         |
| Public DNS provider   | Cloudflare                 |
| Certificate Authority | Let's Encrypt              |
| Default HTTPS port    | 8006                       |
| Target HTTPS port     | 443                        |

The objective is to replace the original management URL:

`https://192.168.0.120:8006`

With a browser-trusted HTTPS URL:

`https://pve02.infra.greenhuang.com`


## 1. Configure Internal DNS

Before requesting a certificate, configure an internal DNS record that resolves the Proxmox hostname to its management IP address.

In Windows Server DNS Manager, create a forward lookup zone named:

`infra.greenhuang.com`

Create the following A record:

| Setting | Value |
| --- | --- |
| Record type | A |
| Name | pve02 |
| Zone | infra.greenhuang.com |
| IP address | 192.168.0.120 |

Verify DNS resolution from a client connected to the local network:

```powershell
Resolve-DnsName pve02.infra.greenhuang.com
```

The hostname should resolve to `192.168.0.120`.

Make sure the client uses the internal DNS server rather than relying exclusively on a public DNS resolver.

## 2. Use Native Proxmox Certificate Management 
Proxmox VE provides built-in certificate management under **System → Certificates**.

The native certificate management system supports:

- Custom certificates issued by external Certificate Authorities.
- Let's Encrypt certificates through the ACME protocol.
- HTTP-01 challenge validation.
- DNS-01 challenge validation.
- Automatic certificate renewal through `pve-daily-update.service`.

There is no need to install Certbot, Nginx, or Nginx Proxy Manager solely for certificate management.

### Step 1 — Register an ACME Account

Register a Let's Encrypt ACME account.  
![pve ssl 1796387955177](https://s3.greenhuang.com/docs/pve-ssl-1796387955177.png)

### Step 2 — Create a Cloudflare API Token

| Setting          | Value                  |
| ---------------- | ---------------------- |
| Plugin ID        | cloudflare-dns         |
| Challenge Type   | DNS                    |
| DNS API          | Cloudflare Managed DNS |
| Validation Delay | 120 seconds            |
Cloudflare Dashboard → `yourdomain.com` → Overview → API 
can get `Zone ID` and `Account ID`  

and under settings > api credentials > api tokens create a token like this  ( `your-dmain.com` in `zone` ) zone policy > dns &zones > DNS: Edit + Zone: Read 

![pve ssl 1796390726068|631x319](https://s3.greenhuang.com/docs/pve-ssl-1796390726068.png)
Use a restricted DNS API token for DNS validation, independently of your existing tunnel.



### Step 3 — Configure the ACME Challenge Plugin


Navigate to:

**Datacenter → ACME → Challenge Plugins**

Click **Add** and configure the Cloudflare DNS challenge plugin.

| Setting | Value |
| --- | --- |
| Plugin ID | cloudflare-dns |
| Challenge type | DNS |
| DNS API | Cloudflare Managed DNS |
| Validation delay | 120 seconds |

Provide the Cloudflare API credentials in the corresponding fields:

```ini
CF_Token=YOUR_CLOUDFLARE_API_TOKEN
CF_Zone_ID=YOUR_CLOUDFLARE_ZONE_ID
```

When the Zone ID is explicitly provided, the Account ID is generally not required.

![Configure the Cloudflare ACME challenge plugin|513x638](https://s3.greenhuang.com/docs/pve-ssl-1796389306028.png)

The validation delay allows sufficient time for the temporary DNS TXT record to propagate before Let's Encrypt attempts domain validation.


### Step 4 — Request a Trusted SSL Certificate
PVE02 → System → Certificates → ACME
Configure the following settings:

| Setting        | Value                         |
| -------------- | ----------------------------- |
| ACME account   | Previously registered account |
| Challenge type | DNS                           |
| Plugin         | cloudflare-dns                |
| Domain         | pve02.infra.greenhuang.com    |
| Alias          | Leave blank                   |

Click **Order Certificates Now**.

Proxmox will automatically perform the following operations:  

![pve ssl 1796389465909|631x390](https://s3.greenhuang.com/docs/pve-ssl-1796389465909.png)

Let's Encrypt supports issuing certificates for internal-only servers using DNS-01 validation. No inbound internet connectivity or public A record is required.

After successful issuance, you should be able to access:

`https://pve02.infra.greenhuang.com:8006`

Without any browser certificate warnings.  



![pve ssl 1796389619604](https://s3.greenhuang.com/docs/pve-ssl-1796389619604.png)

## port redirection from 8006 to 443
Run this on the PVE02 shell as root, assuming 192.168.0.120 is its correct management IP.  
```bash
iptables -t nat -A PREROUTING \
    -d 192.168.0.120 \
    -p tcp --dport 443 \
    -j REDIRECT --to-ports 8006
    
# check the rule
iptables -t nat -L PREROUTING -n -v
```


The rule uses the NAT table to redirect incoming IPv4 TCP connections destined for port 443 to the local Proxmox web service on port 8006.

| Parameter | Description |
| --- | --- |
| `-t nat` | Select the NAT table |
| `-A PREROUTING` | Append a rule to the PREROUTING chain |
| `-d 192.168.0.120` | Match the Proxmox management IP |
| `-p tcp` | Match TCP traffic |
| `--dport 443` | Match the standard HTTPS destination port |
| `-j REDIRECT` | Redirect traffic to the local host |
| `--to-ports 8006` | Forward traffic to the Proxmox web interface |

This is a transparent network-level port translation rather than an HTTP redirect.

The browser continues to communicate using port 443, while the Proxmox web service processes the connection on port 8006.


From another device on the local network, verify HTTPS connectivity:

```powershell
Test-NetConnection pve02.infra.greenhuang.com -Port 443

curl.exe -I https://pve02.infra.greenhuang.com
```

The Proxmox web interface should now be accessible using the standard HTTPS URL `https://pve02.infra.greenhuang.com`  

