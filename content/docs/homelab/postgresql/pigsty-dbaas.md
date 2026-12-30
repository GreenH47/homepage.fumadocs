---
title: Deploy PostgreSQL with Pigsty on an Ubuntu VM
description: Provision an Ubuntu VM in Proxmox, run the Pigsty deployment playbook and change where PostgreSQL stores its write-ahead log.
tags: [PostgreSQL, Linux, Self-hosting]
---

Pigsty is a PostgreSQL infrastructure stack that provides HA, monitoring, backup, and automation out of the box. It can be deployed easily on a single Ubuntu VM, making it ideal for homelab setups.  

# perpare accounts
```
DC01 - Active Directory
ad.greenhuang.com
│
├── Users
│   ├── green                  (Normal user)
│   └── adm-green              (Administrator)
│
└── Groups/Databases
    ├── SG-DB-Admins
    ├── SG-DB-ReadWrite
    └── SG-DB-ReadOnly
                │
                │ LDAP / Kerberos authentication
                ▼
PGSQL01 - PostgreSQL
│
├── Human access (AD authenticated)
│   ├── adm-green → DB administration
│   └── green     → Read-only access
│
└── Application access (PostgreSQL native)
    │
    ├── Database: n8n
    │   └── Role: app_n8n
    │       └── Access to n8n database only
    │
    ├── Database: bitwarden
    │   └── Role: app_bitwarden
    │       └── Access to bitwarden database only
    │
    └── Database: future_app
        └── Role: app_future
            └── Access to future_app database only
```


# deploy and config vm 
## proxmox vm config
```bash
# in case you dont have cloudimg iso
cd /var/lib/vz/template/iso/

wget https://cloud-images.ubuntu.com/releases/26.04/release/ubuntu-26.04-server-cloudimg-amd64.img
```
### Create a new VM 
```bash
qm create 500 \
  --name db-pg-01 \
  --ostype l26 \
  --machine q35 \
  --cpu x86-64-v3 \
  --sockets 1 \
  --cores 4 \
  --memory 8192 \
  --balloon 0 \
  --onboot 1 \
  --scsihw virtio-scsi-single \
  --net0 virtio,bridge=vmbr1 \
  --agent enabled=1 \
  --serial0 socket \
  --vga serial0 \
  --ipconfig0 ip=192.168.1.50/24,gw=192.168.1.1 \
  --nameserver "192.168.1.20" \
  --searchdomain ad.greenhuang.com
```

Import the Ubuntu cloud image as the OS disk and attach to scsi0  

```bash 

qm set 500 \
  --scsi0 local-zfs:0,import-from=/var/lib/vz/template/iso/ubuntu-26.04-server-cloudimg-amd64.img,discard=on,iothread=1,ssd=1

# Resize the OS disk to 32 GB
qm disk resize 500 scsi0 32G
```

the vm disk layout
```bash
VM 500 - db-pg-01
├── scsi0: 32 GB  (Ubuntu OS)
├── scsi1: 100 GB (PostgreSQL data)
└── ide2: Cloud-Init drive
```

```bash
qm set 500 \
  --scsi1 local-zfs:100,discard=on,iothread=1,ssd=1 \
  --boot order=scsi0
```




inside `/var/lib/vz/snippets`  

```yaml

#cloud-config

hostname: db-pg-01
fqdn: db-pg-01.infra.greenhuang.com
prefer_fqdn_over_hostname: false
manage_etc_hosts: true

users:
  - name: greenhuang
    groups:
      - sudo
    shell: /bin/bash
    sudo: ALL=(ALL) NOPASSWD:ALL
    ssh_authorized_keys:
      - ssh-rsa AAAAB3N



ssh_pwauth: false
disable_root: true
package_update: true
package_upgrade: true

packages:
  - qemu-guest-agent
  - curl
  - wget
  - vim
  - git
  - htop
  - ca-certificates

  # Network troubleshooting
  - dnsutils
  - iputils-ping
  - netcat-openbsd
  - traceroute
  - tcpdump
  - openssl

  # LDAP client tools
  - ldap-utils

  # Database infrastructure
  - python3
  - python3-pip
  - python3-venv
  - rsync
  - acl
  - xfsprogs
  - sysstat
  - lsof

timezone: Australia/Melbourne

runcmd:
  # Enable Proxmox QEMU Guest Agent
  - systemctl enable --now qemu-guest-agent

  # Remove all installed Snap packages
  - |
    if command -v snap >/dev/null 2>&1; then
      snap list | awk 'NR>1 {print $1}' | xargs -r -n1 snap remove --purge || true
    fi

  # Remove snapd itself
  - apt-get purge -y snapd

  # Remove leftover Snap directories
  - rm -rf /snap
  - rm -rf /var/snap
  - rm -rf /var/lib/snapd
  - rm -rf /home/greenhuang/snap

  # Prevent snapd being installed again accidentally
  - |
    cat >/etc/apt/preferences.d/nosnap.pref <<'EOF'
    Package: snapd
    Pin: release a=*
    Pin-Priority: -10
    EOF

  # Create database mount point
  - mkdir -p /data

  # Cleanup
  - apt-get autoremove -y
  - apt-get clean

final_message: "DB-PG-01 provisioning completed after $UPTIME seconds."
```

attach `cloud-init` drive  
```bash
qm set 500 --cicustom "user=local:snippets/db-pg-01.yaml"

qm set 500 --ide2 local-zfs:cloudinit

# Generate cloud-init configuration
qm cloudinit update 500

# Display final configuration
qm config 500

qm start 500
# access vm through serial console
qm terminal 500
```

## issues
```bash
[  OK  ] Finished snapd.seeded.service - Wait until snapd is fully seeded.
[  *** ] Job systemd-networkd-wait-online.service/start running (59s / no limit)
```
There is a documented case where cloud-init 26.1 failed to rename an active VirtIO network interface, resulting in a 2-minute and 11-second boot delay.  
[Ubuntu 26.04 (resolute) Failed to start systemd-networkd-wait-online.service \| Proxmox Support Forum](https://forum.proxmox.com/threads/ubuntu-26-04-resolute-failed-to-start-systemd-networkd-wait-online-service.183003/?utm_source=chatgpt.com)  


## Deploy Pigsty
```shell
# Execute deployment playbook based on generated config
./deploy.yml 
```
- Install PostgreSQL
- Configure monitoring (Grafana, exporters)
- Set up backup and extensions
- Initialize the database cluster
Pigsty uses Ansible playbooks to perform all operations in an idempotent way.

## Access Services
After deployment:  
PostgreSQL runs on port `5432`  
Grafana dashboard available via browser `http://ip-address`  
You can connect using psql or any client  
![pigsty dbaas 1775389201023](https://s3.greenhuang.com/docs/pigsty-dbaas-1775389201023.png)  

## change WAL location

```shell
greenhuang@pgsql-server:/var/lib$ sudo -u postgres psql -c "show data_directory;"
 data_directory 
----------------
 /pg/data
(1 row)

Time: 0.268 ms

greenhuang@pgsql-server:/var/lib$ sudo su
root@pgsql-server:/var/lib# cd /pg/data
root@pgsql-server:/pg/data# ls
PG_VERSION            pg_hba.conf.backup    pg_snapshots  postgresql.auto.conf
base                  pg_ident.conf         pg_stat       postgresql.base.conf
current_logfiles      pg_ident.conf.backup  pg_stat_tmp   postgresql.base.conf.backup
global                pg_logical            pg_subtrans   postgresql.conf
patroni.dynamic.json  pg_multixact          pg_tblspc     postgresql.conf.backup
pg_commit_ts          pg_notify             pg_twophase   postmaster.opts
pg_dynshmem           pg_replslot           pg_wal        postmaster.pid
pg_hba.conf           pg_serial             pg_xact
```
located `data` and `wal` folder location  

stop pigsty service `pig pt stop`  

move `wal` folder `sudo mv pg_wal /pgwal/`  

create symlink `sudo ln -s /pgwal/pg_wal /pg/data/pg_wal`  

fix the permission 
```shell
sudo chown -R postgres:postgres /pgwal  
sudo chmod 700 /pgwal/pg_wal
```

Check symlink 
```shell
root@pgsql-server:/pg/data# ls -l /pg/data
total 176
lrwxrwxrwx 1 root     root        13 Apr  5 13:35 pg_wal -> /pgwal/pg_wal

```

restart pigsty service `pig pt start`   
validate from pgsql  
```shell
root@pgsql-server:/pg/data# sudo -u postgres psql
psql (18.3 (Ubuntu 18.3-1.pgdg24.04+1))
Type "help" for help.

postgres@pgsql-server:5432/postgres=# SELECT pg_current_wal_lsn();
 pg_current_wal_lsn 
--------------------
 0/A000380
(1 row)

Time: 1.384 ms


root@pgsql-server:/pg/data# ls /pgwal/pg_wal
000000010000000000000002                  000000010000000000000006          00000002.history
000000010000000000000003                  000000010000000000000007          00000002000000000000000A
000000010000000000000004                  000000010000000000000008          00000002000000000000000B
000000010000000000000004.00000028.backup  000000010000000000000009          archive_status
000000010000000000000005                  00000001000000000000000A.partial  summaries
```

