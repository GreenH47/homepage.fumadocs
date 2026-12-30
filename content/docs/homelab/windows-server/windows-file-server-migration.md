---
title: Plan a NAS migration to Windows Server and test DFS access
description: Identify which clients still depend on the old service, preview a copy, check permissions and validate DFS referrals before retiring a file server.
tags: [Windows, Storage]
keywords: ["move network shares", "file share cutover", "nas replacement"]
---

A drive letter can look exactly the same after a migration while the client is still talking to the old server. That is why I want three pieces of evidence before I retire a file service. I need to know where the client connected, which version of the file it opened and what the signed-in user could do with it.

This is a lab plan based on file server and branch office planning work. The pilot covers two separate changes. First, move a sample NAS share to Windows Server. Then, if the design needs a second location, add a second target behind a stable namespace. Finish the first comparison before introducing the second target.

## Build a pilot that can expose mistakes

Use a disposable source share and two test users. Put a text document containing `version-one` in a general folder. Add a nested folder, a larger file, a long filename and a restricted folder. Make the restricted example readable by User A only.

Record what each user can read, create, rename and delete using dummy files. Include an application that normally opens files over the share. Identify any local NAS groups that have no matching directory group at the destination.

| Lab label | Purpose |
| --- | --- |
| Source | Original share with known test data |
| Target A | Windows file server for the first copy |
| Target B | Optional second location for the branch exercise |
| Client A and Client B | Workstations in the two test sites |
| Domain controllers | Authentication and site information for the lab |

## Separate sign-in history from open files

When the old server also provides directory services, a file migration answers only part of the retirement question. A workstation can authenticate through one controller and open a file on another machine.

On an authorised lab controller, compare the same observation window on each server. Successful [event 4768](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4768) records relate to Kerberos ticket requests and [event 4776](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4776) covers credential validation. A count of events is not a count of computers. Separate failures and machine activity from user sign-ins. Check the audit coverage and log retention before interpreting a quiet period.

For the file service, I use a live snapshot on the Windows server. The following commands show totals without printing client names, user names or file paths. For a NAS, take the equivalent readings from its own management interface.

```powershell
$sessions = @(Get-SmbSession -ErrorAction Stop)
$files = @(Get-SmbOpenFile -ErrorAction Stop)
[pscustomobject]@{
    Sessions = $sessions.Count
    SessionsWithOpens = @($sessions | Where-Object NumOpens -gt 0).Count
    OpenHandles = $files.Count
}
```

Take one snapshot before opening the document, another with it open and a third after closing the application. A mapped connection may remain with zero open files. An application can also open more than one handle. The [SMB session documentation](https://learn.microsoft.com/en-us/powershell/module/smbshare/get-smbsession) explains the fields.

A useful observation window includes normal work, scheduled imports and backups. An empty snapshot at lunchtime cannot clear a nightly dependency.

## Preview the transfer

Prepare a separate empty destination in the lab. This [Robocopy](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy) example uses fictional paths. The `/L` switch lists proposed work without copying or deleting anything.

```powershell
robocopy '\\lab-nas\sample' 'D:\Lab\Sample' /E /L /COPY:DAT /R:1 /W:1
```

Review skipped paths and errors before authorising a pilot copy. The selected flags concern data, attributes and timestamps. Plan the destination access rules independently, especially where NAS-local identities were involved. Use the approved copy method for the actual test and retain the source.

## Catch a copy that looks complete

File counts can agree while the content differs. This **offline PowerShell example** compares two fictional inventories. Each value represents a version marker read from a dummy file. It does not access the filesystem.

```powershell
$source = @{ 'Guide.txt'='v2'; 'Plan.txt'='v1'; 'Rates.txt'='v1' }
$target = @{ 'Guide.txt'='v1'; 'Plan.txt'='v1'; 'Old.txt'='v1' }
$paths = @($source.Keys) + @($target.Keys)
foreach ($path in ($paths | Sort-Object -Unique)) {
    $state = if (-not $target.ContainsKey($path)) {
        'Missing at target'
    } elseif (-not $source.ContainsKey($path)) {
        'Target only'
    } elseif ($source[$path] -ne $target[$path]) {
        'Different version'
    } else {
        'Matches'
    }
    "$path | $state"
}
```

**Sample output**

```text
Guide.txt | Different version
Old.txt | Target only
Plan.txt | Matches
Rates.txt | Missing at target
```

Both inventories contain three files. Only one matches. I would pause the move, determine why the guide is older and investigate the target-only file before reconciling anything. A target-only file could be somebody’s new work.

For the pilot, compare a sample of actual files on both sides, open them in their usual application and test recovery of one file to a separate location. Repeat the two-user access matrix through the network share. Checking a folder locally as an administrator misses the user’s network access path.

## Keep the drive mapping stable across sites

[DFS Namespaces](https://learn.microsoft.com/en-us/windows-server/storage/dfs-namespaces/dfs-overview) gives clients a logical path and a referral to a folder target. Adding a target does not copy the files. If using [Azure File Sync](https://learn.microsoft.com/en-us/azure/storage/file-sync/file-sync-planning), check its sync health separately from the namespace configuration.

Start with one known-good target. Prepare Target B with the same version markers and intended permissions before making it eligible for referrals. On each test workstation, open the namespace folder in a fresh session and inspect the selected site and connection privately.

```powershell
nltest /dsgetsite
Get-SmbConnection | Select-Object ServerName, ShareName, NumOpens
```

Record only the lab labels in the worksheet. A client in Site B reaching Target A with the correct data suggests a referral or site-mapping question. A client reaching Target B but seeing an older file points towards data readiness.

For the fallback test, close the dummy documents and temporarily withdraw the new target from referrals in the isolated lab. Compare a new session with an existing one. Note any cached referral and confirm that the original drive mapping opens the same file with the expected permissions.

## Cutover and rollback decision

Agree on a write freeze, make the final difference check and record which copy is authoritative. Open a controlled file through the normal mapped drive, save a new version and verify it from a second client. Confirm that User B still cannot access the restricted folder.

If the pilot fails before new writes begin, retain the old path while investigating. If users have already saved files at the destination, reconcile those changes before reverting the mapping. Keeping both copies independently writable creates a second migration problem.

The acceptance result for this design is a stable path, current data, correct access, demonstrated recovery and a documented fallback. Those are lab targets. The planning material does not establish a completed branch rollout.
