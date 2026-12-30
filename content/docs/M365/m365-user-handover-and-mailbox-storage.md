---
title: Manage Microsoft 365 offboarding, group ownership and mailbox archives
description: Check ownership, archive usage and delegated access before changing a departing user’s services. Includes a repeatable group audit and a two-user handover test.
tags: [Microsoft 365, Exchange Online]
keywords: ["employee leaving", "staff departure", "mailbox full", "transfer group ownership"]
---

The first thing I ask about a departing user is who will take over their work. The answer is often different for a shared inbox, a project folder and a team the user owns. A replacement who can read yesterday’s email may still have no way to manage the group or find a file.

For a lab rehearsal I use two disposable users, **User A** and **User B**, one Microsoft 365 group, one test mailbox and a team-owned document library. A owns the group and is also a member. B is a member. I place one dummy document inside the approved handover folder and another outside it.

## Agree on the cutoff and the evidence

Confirm the approved access cutoff, the owner of each dataset, the retention requirements and who can accept the handover. Record decisions before the cutoff so that data transfer work does not delay the required sign-in restrictions. Follow the organisation’s authorised [offboarding process](https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/remove-former-employee) for access and session controls.

For this exercise my acceptance tests are deliberately narrow.

| Area | What must be demonstrated |
| --- | --- |
| Departing identity | The authorised restriction was applied and its effect was checked |
| Group | Someone remaining can manage the group |
| Mail | The recipient can open the agreed items from their own session |
| Files | The recipient can open the handover folder and cannot open the excluded example |
| Retention | Storage, archive and hold requirements have an owner and a recorded decision |

## Compare group membership and ownership

An ownership report tells me who can administer a group. The direct member list answers a different question. Adding the two counts would double-count A in this example.

This **offline PowerShell exercise** models two groups. It uses synthetic labels and writes the CSV to the console so it can be inspected before saving.

```powershell
$groups = @(
    @{ Label='Group 1'; Owners=@('A'); Members=@('A','B') }
    @{ Label='Group 2'; Owners=@('A','B'); Members=@('B','C') }
)
$departing = 'A'
$report = foreach ($group in $groups) {
    $remaining = @($group.Owners | Where-Object { $_ -ne $departing })
    $people = @(($group.Owners + $group.Members) | Sort-Object -Unique)
    [pscustomobject]@{
        Group = $group.Label
        Owners = $group.Owners.Count
        Members = $group.Members.Count
        Unique = $people.Count
        OwnersAfter = $remaining.Count
        Review = if ($remaining.Count -eq 0) { 'Assign owner' } else { 'Verify owner' }
    }
}
$report | ConvertTo-Csv -NoTypeInformation
```

**Sample output**

```text
"Group","Owners","Members","Unique","OwnersAfter","Review"
"Group 1","1","2","2","0","Assign owner"
"Group 2","2","2","3","1","Verify owner"
```

Group 1 has two people and would have no owner left. Group 2 has three people across four role assignments. For Group 1, add B as an owner in the lab, check B’s ability to manage the group, then repeat the comparison. The expected remaining owner count is one.

To open the fictional report in Excel, run this separate optional step in a lab working directory. It refuses to overwrite an existing file.

```powershell
$report | Export-Csv -Path ./lab-group-review.csv -NoTypeInformation -NoClobber
```

## Compare with one real lab group

For a connected Microsoft Graph PowerShell session with the appropriate read permissions, this check counts [owners](https://learn.microsoft.com/en-us/graph/api/group-list-owners) and [direct members](https://learn.microsoft.com/en-us/graph/api/group-list-members) without printing their identities. Enter object IDs only in the private lab session.

```powershell
$groupId = (Read-Host 'Test group object ID').Trim()
$leaverId = (Read-Host 'Departing test user object ID').Trim()
if (-not $groupId -or -not $leaverId) { throw 'Both test IDs are required' }
$owners = @(Get-MgGroupOwner -GroupId $groupId -All -ErrorAction Stop)
$members = @(Get-MgGroupMember -GroupId $groupId -All -ErrorAction Stop)
[pscustomobject]@{
    OwnerObjects = $owners.Count
    MemberObjects = $members.Count
    DepartingUserIsOwner = $leaverId -in $owners.Id
    OtherOwnerObjects = @($owners | Where-Object Id -ne $leaverId).Count
}
```

Check the remaining owner objects in the private console before treating them as people who can accept responsibility. Direct membership alone cannot establish inherited access. Keep distribution groups, dynamic groups and mail-enabled security groups separately identified when expanding the audit. An unsuccessful query goes on an exceptions list. It should never become a zero count.

## Check the primary mailbox and archive before handover

A primary mailbox close to its quota and an empty archive can coexist. I check the two stores separately before discussing conversion, licences or a change to retention.

Use Exchange Online PowerShell with an authorised test mailbox. The snippet reads the current state and prints only capacity and policy indicators.

```powershell
$box = 'handover@example.com'
$m = Get-Mailbox -Identity $box -ErrorAction Stop
$m | Select-Object ArchiveStatus, IssueWarningQuota, ProhibitSendQuota,
    ProhibitSendReceiveQuota, @{Name='HasPolicy'; Expression={ [bool]$_.RetentionPolicy }}
Get-EXOMailboxStatistics -Identity $box -ErrorAction Stop |
    Select-Object @{Name='Store'; Expression={ 'Primary' }}, TotalItemSize, ItemCount
if ($m.ArchiveStatus -eq 'Active') {
    Get-EXOMailboxStatistics -Identity $box -Archive -ErrorAction Stop |
        Select-Object @{Name='Store'; Expression={ 'Archive' }}, TotalItemSize, ItemCount
}
```

If no archive is available, check [provisioning and licensing](https://learn.microsoft.com/en-us/purview/enable-archive-mailboxes). If an archive exists but expected mail has not moved, inspect the assigned policy and its linked tags. The following continuation displays actions and ages without listing mailbox or policy names.

```powershell
if ($m.RetentionPolicy) {
    $policy = Get-RetentionPolicy -Identity $m.RetentionPolicy -ErrorAction Stop
    foreach ($tag in $policy.RetentionPolicyTagLinks) {
        Get-RetentionPolicyTag -Identity $tag -ErrorAction Stop |
            Select-Object Type, RetentionEnabled, AgeLimitForRetention, RetentionAction
    }
}
```

Look for the effective scope, age and action. An item younger than the applicable move threshold can remain in the primary mailbox. A tag that deletes content has a different effect from a move-to-archive tag. Check [Microsoft’s MRM policy examples](https://learn.microsoft.com/en-us/purview/set-up-an-archive-and-deletion-policy-for-mailboxes) before proposing a change.

Take a second snapshot after normal processing and check the location of one known eligible item. New mail may offset the space freed by moving old items. Do not infer that processing failed from the total size alone.

## Prove the handover from the recipient’s session

Decide whether the approved mailbox path is delegation, forwarding or conversion. Review [Microsoft’s mailbox handover guidance](https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/remove-former-employee-step-4) and the applicable storage, archive, licence and hold requirements. Keep the account and required services available while that decision is outstanding.

1. From B’s own session, open the agreed historical message. If future delivery is in scope, send a fresh test message as well.
2. Transfer the approved dummy content to the team library. Have B open the destination copy using a fresh browser session.
3. Try the excluded document. Unexpected access needs investigation just as much as a failed transfer.
4. Check that a nominated person can manage each group after the ownership change.
5. Record the authorised access restriction result separately from B’s data checks.

## Example handover outcome

In the fictional exercise, Group 1 still needs an owner at the first review. Suppose B can open the mailbox and the agreed document, but the archive requirement remains undecided. I would mark mail access and file transfer as verified, keep ownership and licensing open, and name the next decision maker. There is no account deletion or organisation-wide policy change in this exercise.
