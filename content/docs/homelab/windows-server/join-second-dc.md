---
title: Add a second Active Directory domain controller on Windows Server 2025
description: Check domain health, promote a second server and verify Active Directory replication with repadmin and time synchronisation with w32tm.
tags: [Windows, Active Directory]
keywords: ["additional dc", "domain controller replication"]
---

I added a second domain controller (DC) to my existing Active Directory domain, `greenhuang.local`. After promotion I checked that both servers appeared in the domain, that they replicated changes and that their clocks agreed.

# Check Active Directory health and functional levels [#health-check]

```powershell
# Make sure AD is healthy
dcdiag /v

# Confirm your functional level supports a 2025 DC (2016 is enough)
Get-ADDomain | Select Name,DomainMode
Get-ADForest | Select Name,ForestMode

```

# Prepare the second server [#perpare-second-dc]

I followed [Microsoft’s domain controller upgrade guide](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/deploy/upgrade-domain-controllers).

1. Rename the server and restart it.
2. Assign a static IP address and configure DNS so the server can resolve the existing domain.
3. Ping the domain name to check connectivity.
4. Install updates and the Active Directory Domain Services role, then restart.

# Join the domain and promote the server [#join-dc]

I joined the new server to my lab domain with PowerShell.

```powershell
Add-Computer -DomainName greenhuang.local -Credential greenhuang\Administrator -Restart
```

After the restart, I opened **Server Manager → AD DS → More… → Promote this server to a domain controller**. I chose to add a domain controller to the existing domain, applied the settings and restarted the server.

![join second dc 1768708920147](https://s3.greenhuang.com/docs/join-second-dc-1768708920147.png)


![join second dc 1768709299040](https://s3.greenhuang.com/docs/join-second-dc-1768709299040.png)


The new domain controller now appeared in the forest.

![join second dc 1768709449553](https://s3.greenhuang.com/docs/join-second-dc-1768709449553.png)

From one controller, I listed both servers and checked the replication summary for failures.

```powershell
Get-ADDomainController -Filter * | Select HostName,IPv4Address,IsGlobalCatalog

repadmin /replsummary
```

![join second dc 1768710034005](https://s3.greenhuang.com/docs/join-second-dc-1768710034005.png)


# Configure NTP and check time synchronisation [#configure-ntp]

I used `netdom query fsmo` to identify the PDC emulator, then configured its time source.

```powershell
# check which is the master
netdom query fsmo

# change ntp source and restart service
w32tm /config /syncfromflags:manual /manualpeerlist:"0.au.pool.ntp.org,0x8 1.au.pool.ntp.org,0x8" /reliable:yes /update

net stop w32time
net start w32time
w32tm /resync /force

```
![join second dc 1768715513303](https://s3.greenhuang.com/docs/join-second-dc-1768715513303.png)



On the other domain controller, I used the domain hierarchy for time synchronisation.

```powershell
w32tm /config /syncfromflags:domhier /update
net stop w32time
net start w32time
w32tm /resync /rediscover /nowait

```

Finally, I compared the clocks on both domain controllers with `w32tm /monitor /domain:greenhuang.local`.

![join second dc 1768716412443](https://s3.greenhuang.com/docs/join-second-dc-1768716412443.png)
