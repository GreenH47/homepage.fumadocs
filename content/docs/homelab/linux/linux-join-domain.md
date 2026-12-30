---
title: Join a Linux VM to an Active Directory domain
description: Check DNS discovery and Kerberos authentication before joining a Linux virtual machine to a Windows domain.
tags: [Linux, Active Directory]
keywords: ["ubuntu domain login"]
---
AD structure may look like. Do not grant your database service accounts permission to log in to Ubuntu. Database access and operating system access should remain separate security boundaries. 
```
ad.greenhuang.com
└── Homelab
    ├── Servers
    │   ├── Windows
    │   └── Linux
    │       └── DB-PG-01.infra.greenhuang.com
    │
    ├── Users
    │   ├── Standard
    │   ├── Admins
    │   └── ServiceAccounts
    │       ├── svc-pg-ldap
    │       ├── svc-pg-n8n
    │       └── svc-pg-bitwarden
    │
    └── Groups
        ├── Infrastructure
        │   └── sg-linux-admins
        │
        └── Databases
            ├── sg-db-readonly
            └── sg-db-readwrite
```

if the dns is disjoint namespace you need change on DC
```powershell
# Add your infrastructure DNS suffix
Set-ADDomain `
    -Identity "ad.greenhuang.com" `
    -AllowedDNSSuffixes @{Add="infra.greenhuang.com"}
    
# Validate
Get-ADDomain | Select-Object DNSRoot,AllowedDNSSuffixes
```
# validate
```bash
hostnamectl

hostname -f

ip -br addr

resolvectl status

timedatectl

dig +short dc01.ad.greenhuang.com

dig +short SRV _ldap._tcp.dc._msdcs.ad.greenhuang.com

dig +short SRV _kerberos._tcp.ad.greenhuang.com

nc -zv dc01.ad.greenhuang.com 389

nc -zv dc01.ad.greenhuang.com 88

nc -zv dc01.ad.greenhuang.com 445

nc -zv dc01.ad.greenhuang.com 464

nc -zv dc01.ad.greenhuang.com 3268
```
# config VM
```bash
sudo hostnamectl set-hostname db-pg-01.infra.greenhuang.com

sudo apt install -y \
  realmd \
  sssd \
  sssd-ad \
  sssd-tools \
  adcli \
  krb5-user \
  libnss-sss \
  libpam-sss \
  samba-common-bin \
  packagekit \
  ldap-utils
```

# validate and test run
```bash
realm discover --verbose ad.greenhuang.com

greenhuang@db-pg-01:~$ realm discover --verbose ad.greenhuang.com
 * Resolving: _ldap._tcp.ad.greenhuang.com
 * Performing LDAP DSE lookup on: 192.168.1.20
 * Successfully discovered: ad.greenhuang.com
ad.greenhuang.com
  type: kerberos
  realm-name: AD.GREENHUANG.COM
  domain-name: ad.greenhuang.com
  configured: no
  server-software: active-directory
  client-software: sssd
  required-package: sssd-tools
  required-package: sssd
  required-package: libnss-sss
  required-package: libpam-sss
  required-package: adcli
  required-package: samba-common-bin
```

dry run join domain  
```bash
greenhuang@db-pg-01:~$ kinit svc-pg-ldap@AD.GREENHUANG.COM
Password for svc-pg-ldap@AD.GREENHUANG.COM: 


greenhuang@db-pg-01:~$ klist
Ticket cache: FILE:/tmp/krb5cc_1000
Default principal: svc-pg-ldap@AD.GREENHUANG.COM

Valid starting     Expires            Service principal
11/30/26 23:07:10  12/01/26 09:07:10  krbtgt/AD.GREENHUANG.COM@AD.GREENHUANG.COM
        renew until 12/01/26 23:07:06
        
        
# Clear the temporary Kerberos ticket after testing
kdestroy
```


# join domain
```bash
sudo realm join \
  --verbose \
  --client-software=sssd \
  --membership-software=adcli \
  --computer-name=DB-PG-01 \
  --computer-ou="OU=Linux,OU=Servers,OU=Homelab,DC=ad,DC=greenhuang,DC=com" \
  --user=Administrator \
  ad.greenhuang.com
```
Replace Administrator with your actual AD administrative account. You only need this privileged account during enrollment. Afterward, Ubuntu uses its own computer account and Kerberos keytab to maintain the domain trust.   
![linux join domain 1796041681760](https://s3.greenhuang.com/docs/linux-join-domain-1796041681760.png)

```bash
greenhuang@db-pg-01:~$ realm list
ad.greenhuang.com
  type: kerberos
  realm-name: AD.GREENHUANG.COM
  domain-name: ad.greenhuang.com
  configured: kerberos-member
  server-software: active-directory
  client-software: sssd
  required-package: sssd-tools
  required-package: sssd
  required-package: libnss-sss
  required-package: libpam-sss
  required-package: adcli
  required-package: samba-common-bin
  login-formats: %U@ad.greenhuang.com
  login-policy: allow-realm-logins
greenhuang@db-pg-01:~$ sudo adcli testjoin
adcli: couldn't connect to infra.greenhuang.com domain: Couldn't find usable domain controller to connect to
greenhuang@db-pg-01:~$ sudo klist -k /etc/krb5.keytab
Keytab name: FILE:/etc/krb5.keytab
KVNO Principal
---- --------------------------------------------------------------------------
   2 DB-PG-01$@AD.GREENHUANG.COM
   2 DB-PG-01$@AD.GREENHUANG.COM
   2 host/DB-PG-01@AD.GREENHUANG.COM
   2 host/DB-PG-01@AD.GREENHUANG.COM
   2 host/db-pg-01.infra.greenhuang.com@AD.GREENHUANG.COM
   2 host/db-pg-01.infra.greenhuang.com@AD.GREENHUANG.COM
   2 RestrictedKrbHost/DB-PG-01@AD.GREENHUANG.COM
   2 RestrictedKrbHost/DB-PG-01@AD.GREENHUANG.COM
   2 RestrictedKrbHost/db-pg-01.infra.greenhuang.com@AD.GREENHUANG.COM
   2 RestrictedKrbHost/db-pg-01.infra.greenhuang.com@AD.GREENHUANG.COM
greenhuang@db-pg-01:~$ sudo systemctl status sssd --no-pager
● sssd.service - System Security Services Daemon
     Loaded: loaded (/usr/lib/systemd/system/sssd.service; enabled; preset: enabled)
     Active: active (running) since Mon 2026-11-30 23:24:16 AEDT; 9min ago
 Invocation: 9b77d41429fc4c62a7c782d60345b30c
    Process: 7821 ExecStartPre=/bin/chown -f -R -H root:sssd /etc/sssd (code=exited, status=0/SUCCESS)
    Process: 7823 ExecStartPre=/bin/chmod -f -R g+r /etc/sssd (code=exited, status=0/SUCCESS)
    Process: 7825 ExecStartPre=/bin/chmod -f g+x /etc/sssd (code=exited, status=0/SUCCESS)
    Process: 7827 ExecStartPre=/bin/chmod -f g+x /etc/sssd/conf.d (code=exited, status=0/SUCCESS)
    Process: 7835 ExecStartPre=/bin/chmod -f g+x /etc/sssd/pki (code=exited, status=1/FAILURE)
    Process: 7838 ExecStartPre=/bin/sh -c /bin/chown -f -h sssd:sssd /var/lib/sss/db/*.ldb (code=exited, status=1/FAILURE)
    Process: 7841 ExecStartPre=/bin/chown -f -R -h sssd:sssd /var/lib/sss/gpo_cache (code=exited, status=0/SUCCESS)
    Process: 7843 ExecStartPre=/bin/sh -c /bin/chown -f -h sssd:sssd /var/log/sssd/*.log* (code=exited, status=1/FAILURE)
   Main PID: 7846 (sssd)
      Tasks: 5 (limit: 8173)
     Memory: 50.7M (peak: 57M)
        CPU: 233ms
     CGroup: /system.slice/sssd.service
             ├─7846 /usr/sbin/sssd -i --logger=files
             ├─7861 /usr/libexec/sssd/sssd_be --domain ad.greenh…
             ├─7863 /usr/libexec/sssd/sssd_nss --logger=files
             ├─7864 /usr/libexec/sssd/sssd_pam --logger=files
             └─7865 /usr/libexec/sssd/sssd_pac --logger=files

Nov 30 23:24:16 db-pg-01.infra.greenhuang.com systemd[1]: Start….
Nov 30 23:24:16 db-pg-01.infra.greenhuang.com sssd[7846]: Start…p
Nov 30 23:24:16 db-pg-01.infra.greenhuang.com sssd_be[7861]: Sta…
Nov 30 23:24:16 db-pg-01.infra.greenhuang.com sssd_nss[7863]: St…
Nov 30 23:24:16 db-pg-01.infra.greenhuang.com sssd_pam[7864]: St…
Nov 30 23:24:16 db-pg-01.infra.greenhuang.com sssd_pac[7865]: St…
Nov 30 23:24:16 db-pg-01.infra.greenhuang.com systemd[1]: Start….
Hint: Some lines were ellipsized, use -l to show in full.
greenhuang@db-pg-01:~$ sudo sssctl domain-status ad.greenhuang.com
Online status: Online

Active servers:
AD Global Catalog: not connected
AD Domain Controller: dc01.ad.greenhuang.com

Discovered AD Global Catalog servers:
None so far.
Discovered AD Domain Controller servers:
- dc01.ad.greenhuang.com

greenhuang@db-pg-01:~$ 
```