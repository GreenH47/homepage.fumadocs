---
title: Diagnose random workstation restarts with a RAM test
description: Reproduce a workstation restart, compare memory modules in supported slots and verify the reduced configuration before replacement.
tags: [Hardware, Troubleshooting]
keywords: ["faulty memory", "bad ram", "pc randomly reboots", "computer keeps restarting"]
---

A workstation restarted at irregular intervals. Updates and firmware were part of the initial checks, but the first repeatable failure came from a memory stress test. OCCT reported memory errors. With several modules installed, that still left an important question. Would the error follow a particular stick of memory?

## Get a baseline before opening the case

Start with the original workload. Note whether the restart happened during a demanding task, at idle or while waking from sleep. Establish whether someone saw an error screen, a sudden power loss or an orderly shutdown. Record the time of the last incident and check the surrounding system events privately.

[Microsoft's guide to unexpected reboots](https://learn.microsoft.com/en-us/troubleshoot/windows-server/performance/troubleshoot-unexpected-reboots-system-event-logs) explains the different shutdown and restart records. A record of an unclean shutdown is useful for the timeline. On its own it cannot identify a bad memory module.

On Windows I use this read-only PowerShell check to capture how many memory devices the system reports and their total installed capacity. It prints only the two totals. Run it again after the hardware change. The [Win32_PhysicalMemory class](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-physicalmemory) reports capacity in bytes.

```powershell
$modules = @(Get-CimInstance -ClassName Win32_PhysicalMemory -ErrorAction Stop)
if ($modules.Count -eq 0) { throw 'No memory devices reported' }
$bytes = ($modules | Measure-Object -Property Capacity -Sum).Sum
[pscustomobject]@{
    ModuleCount = $modules.Count
    InstalledGiB = [math]::Round($bytes / 1GB, 1)
}
```

Compare the totals with the expected configuration. An absent module needs attention even when a test of the remaining memory passes. Keep the actual hardware identifiers out of a shared worksheet.

## Change one thing per run

Save work, back up important data and arrange downtime. Check the manufacturer's service manual for removable memory, supported slots, population order and handling precautions. Power down and disconnect power as directed before touching the modules. Follow the model's battery isolation and antistatic instructions. [Dell's memory testing walkthrough](https://www.dell.com/support/contents/en-us/videos/videoplayer/how-to-test-ram-sticks/6355896905112) illustrates an individual-module comparison.

Give the modules paper labels A and B. Photograph the original layout privately or sketch it on paper. Use the same test version, settings and duration when comparing runs. Record a test that stopped early as incomplete unless it already reported an error.

| Run | What stays fixed | What changes | What it tells you |
| --- | --- | --- | --- |
| Baseline | Original configuration | Repeat the workload and memory test | Is the failure reproducible? |
| Module comparison | One supported single-module slot | A, then B | Does the error follow one module? |
| Slot comparison | A module that passed | Another supported single-module slot, if available | Does the error follow a slot? |
| Recovery | Supported remaining set | Return to the original workload | Does the workstation stay up? |

Skip the second slot comparison if the board requires a particular slot for a single module. A failure to boot in an unsupported arrangement is a poor basis for replacing a part.

## Summarise a fictional bench test

This offline PowerShell example assumes a board that supports either test position. Each row represents a completed test. The labels and results are invented. The script lists the positions in which each module produced errors, so the pattern remains visible even when several tests are recorded.

```powershell
$runs = @'
Module,Position,Errors
A,First,0
B,First,3
A,Second,0
B,Second,1
'@ | ConvertFrom-Csv

foreach ($group in ($runs | Group-Object Module | Sort-Object Name)) {
    $failed = @($group.Group | Where-Object { [int]$_.Errors -gt 0 })
    $positions = if ($failed.Count) { $failed.Position -join ', ' } else { 'none' }
    "$($group.Name) | $($group.Count) runs | errors at $positions"
}
```

**Sample output**

```text
A | 2 runs | errors at none
B | 2 runs | errors at First, Second
```

B produces errors in both positions while A passes in both. That would make B the first module to isolate. If both modules fail only in the same position, investigate the slot and board. If the individual runs pass but the full configuration fails, check the supported module combination, population order and memory settings. Keep changes to firmware and memory settings separate from module swaps so the comparison stays useful.

## What happened after isolation

In the actual case, individual testing isolated one faulty DIMM. I removed it and installed the remaining memory in the recommended positions. The workstation stayed stable during the follow-up check. The user had less memory available, which matters when returning to a demanding workload.

I would record three milestones in the handover.

- **Fault isolated.** A module produced repeatable errors during individual testing.
- **Service restored at reduced capacity.** Record the new total and repeat the original workload. Watch for new restarts during ordinary use.
- **Replacement verified.** After fitting compatible replacement memory, confirm the expected capacity, run a longer memory test and repeat the workload. Review only events since the change.

The first two milestones were reached. A completed replacement and extended stability test were still unverified.
