---
title: Rebuild and verify an Active Directory forest
description: Check DNS, Kerberos discovery and time services, then enable the Active Directory Recycle Bin and review account security.
tags: [Windows, Active Directory]
---
[Configure Security Baselines for Windows Server 2025 \| Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/security/osconfig/osconfig-how-to-configure-security-baselines?utm_source=chatgpt.com&tabs=online%2Cconfigure)  

```
Public domain:
greenhuang.com          ← Cloudflare

AD forest/root domain:
ad.greenhuang.com

Domain controller:
DC01.ad.greenhuang.com

Internal infrastructure DNS zone:
lab.greenhuang.com
```

```
Name: DC01
OS: Windows Server 2025 Standard Desktop Experience

CPU: 2-4 vCPU
RAM: 8 GB
OS disk: 80 GB
NIC: VirtIO
Disk controller: VirtIO SCSI
Firmware: UEFI/OVMF
Machine: q35
QEMU Guest Agent: enabled
```


```
Windows PC
    │
    │ DNS
    ▼
192.168.0.10
DC01
    │
    ├── ad.greenhuang.com
    │     resolve locally
    │
    ├── lab.greenhuang.com
    │     resolve locally
    │
    └── google.com
           │
           ▼
        1.1.1.1
```


# check health
```powershell
# Check AD domain and forest
Get-ADDomain
Get-ADForest

# Check FSMO role holders
netdom query fsmo

# Check domain controller health
dcdiag /q

# Detailed DNS health checks
dcdiag /test:dns /v

# Check DNS zones
Get-DnsServerZone

# Check network configuration
Get-NetIPConfiguration
```


# Dns
Open **Server Manager → Tools → DNS → DC01 → Properties → Forwarders**.打开**服务器管理器 → 工具 → DNS → DC01 → 属性 → 转发器** 。

Add your preferred upstream resolvers, for example Cloudflare and Quad9.添加您首选的上游解析器，例如 Cloudflare 和 Quad9。


```powershell
# Check domain controller hostname
Resolve-DnsName dc01.ad.greenhuang.com

# Check LDAP service discovery
Resolve-DnsName `
  -Name _ldap._tcp.dc._msdcs.ad.greenhuang.com `
  -Type SRV

# Check Kerberos discovery
Resolve-DnsName `
  -Name _kerberos._tcp.ad.greenhuang.com `
  -Type SRV

# Verify DNS resolution through DC01
nslookup microsoft.com 192.168.1.20
```


# time service
```powershell
w32tm /config `
  /manualpeerlist:"0.au.pool.ntp.org,0x8 1.au.pool.ntp.org,0x8" `
  /syncfromflags:manual `
  /reliable:yes `
  /update

Restart-Service w32time

w32tm /resync /rediscover

w32tm /query /source
w32tm /query /status
```

![rebuild ad forest 1795693579566](https://s3.greenhuang.com/docs/rebuild-ad-forest-1795693579566.png)
# enable Active Directory Recycle
Open **Server Manager → Tools → Active Directory Administrative Center**.打开**服务器管理器 → 工具 → Active Directory 管理中心** 。

Select `ad.greenhuang.com`, then choose **Enable Recycle Bin** from the Tasks panel.选择 `ad.greenhuang.com` ，然后从“任务”面板中选择 **“启用回收站”** 。

```powershell
Enable-ADOptionalFeature `
    -Identity "Recycle Bin Feature" `
    -Scope ForestOrConfigurationSet `
    -Target "ad.greenhuang.com"
```

# account security
Open **Server Manager → Tools → Group Policy Management**.打开**服务器管理器 → 工具 → 组策略管理** 。

Navigate to:导航至：

`Forest → Domains → ad.greenhuang.com → Default Domain Policy → Edit`林 → 域名 → ad.greenhuang.com → 默认域名策略 → 编辑

Go to:前往：

`Computer Configuration → Policies → Windows Settings → Security Settings → Account Policies`计算机配置 → 策略 → Windows 设置 → 安全设置 → 帐户策略

For your homelab, I suggest the following initial settings:对于您的家庭实验室，我建议您进行以下初始设置：

|Policy政策|Suggested value建议值|
|---|---|
|Minimum password length密码长度最小值|14 characters14 个字符|
|Enforce password history强制执行密码历史记录|24|
|Password complexity密码复杂度|Enabled已启用|
|Reversible encryption可逆加密|Disabled已禁用|
|Account lockout threshold账户锁定阈值|10 failures10次​​失败|
|Lockout duration锁定持续时间|15 minutes15分钟|
|Reset lockout counter重置锁定计数器|15 minutes15分钟|
|Routine password expiration例行密码过期|Avoid unless required by policy除非政策要求，否则应避免。|

![rebuild ad forest 1795693560802](https://s3.greenhuang.com/docs/rebuild-ad-forest-1795693560802.png)

Strong passphrases and unique passwords are preferable to frequent forced password changes without evidence of compromise.比起频繁强制更改密码而没有证据表明密码已被泄露，使用强密码短语和唯一密码是更可取的。

Keep domain account password and lockout policy at the domain level. For device-specific hardening, create separate GPOs linked to the appropriate OUs.将域帐户密码和锁定策略保留在域级别。对于特定设备的加固，请创建链接到相应组织单元 (OU) 的单独组策略对象 (GPO)。

```
Active Directory Domain: ad.greenhuang.com
Domain Controller: DC01 (192.168.1.20)
Operating System: Windows Server 2025

ad.greenhuang.com
│
├── Builtin                         [Default AD container]
│
├── Computers                       [Default computer container]
│
├── Domain Controllers              [Default AD OU]
│   └── DC01                        # Windows Server 2025 DC
│
├── Domain management               [Existing OU]
│
├── ForeignSecurityPrincipals       [Default AD container]
│
├── Users                           [Default AD container]
│
└── Homelab                         [Custom root OU]
    │
    ├── Servers                     # Domain-joined server objects
    │   ├── Windows                 # Windows Server computer 
    │   └── Linux                   # Linux server computer 
    │
    ├── Groups                      # Role-based access control (RBAC)
    │   │
    │   ├── Infrastructure          # Infrastructure access groups
    │   │   ├── Proxmox VE
    │   │   ├── Kubernetes / K3s
    │   │   └── Network equipment
    │   │
    │   ├── Databases               # Database access groups
    │   │   ├── PostgreSQL
    │   │   └── Future databases
    │   │
    │   ├── Applications            # Application access groups
    │   │   ├── Authentik
    │   │   └── Other web services
    │   │
    │   └── ServerAccess            # Operating system access groups
    │       ├── Linux SSH
    │       ├── Linux Sudo
    │       └── Windows RDP
    │
    └── Users                       # User identities
        ├── Standard                # Regular user accounts
        ├── Admins                  # Privileged user accounts
        └── ServiceAccounts         # Application/service identities
```