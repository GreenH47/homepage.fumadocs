---
title: Mailbox migration to Microsoft 365 from hosted Exchange or another tenant
description: Choose a migration path, check aliases and DNS, then test sign-in, mail flow and files from a Windows 11 workstation.
tags: [Microsoft 365, Exchange Online]
keywords: ["move email to Microsoft 365", "tenant to tenant", "mail cutover"]
---

The migration dashboard says **Completed**. A user opens Outlook, finds last week’s messages and asks why a message sent to an old alias this morning is missing. These are three different tests. The first concerns the copy job, the second checks historical data and the third checks where new mail goes.

I use one pilot mailbox to follow all three paths. This guide draws on two separate moves, one from hosted Exchange and another between Microsoft 365 tenants. The test addresses and CSV below are fictional.

## Choose the path before building a batch

| Starting point | What to establish first | What can stop the move |
| --- | --- | --- |
| Hosted Exchange | Which migration methods the provider supports and which item types the chosen tool can copy | A connection test fails, a permission is missing or the tool cannot copy an important item type |
| Another Microsoft 365 tenant | Who administers each tenant, how the destination identity will be prepared and whether the migration is licensed | A recipient mismatch, an unsupported mailbox state or a missing migration entitlement |

For hosted Exchange, compare [Microsoft’s migration options](https://learn.microsoft.com/en-us/exchange/mailbox-migration/mailbox-migration) with the provider’s supported methods. The hosted move I worked on used a pre-stage copy and a later incremental pass. Check that the chosen tool actually supports that sequence.

For a [native cross-tenant move](https://learn.microsoft.com/en-us/microsoft-365/enterprise/cross-tenant-mailbox-migration), both sides need preparation. Agree on the pilot scope with the source administrator. The target mail user must represent the intended source mailbox. Check the mailbox identifier and, if an archive exists, its identifier too. Validate the relationship and endpoint before starting a pilot. Keep these identifiers in the private change record.

## Give the pilot a known starting state

For a lab I use one test user, two aliases, a shared mailbox and a second user with delegated access. I create a nested folder, a recurring meeting, a contact and an old message that I can recognise after the move. I record the last message received before the initial copy.

A personal cloud account, team files and a user’s Windows profile need their own checks. I record the folders that must be available on the workstation after the move, the groups that grant access and one file the pilot should be able to open through each group. Seeing an empty but synchronised folder on day one would otherwise look like success.

## Check the address list before changing Exchange

The easiest mistake is to lose a secondary address because the migration sheet only lists primary addresses. A second mistake is to assign an address already used by another recipient.

This **offline PowerShell example** compares a proposed CSV with two small, invented recipient lists. It prints a decision for every row and makes no changes.

```powershell
$csv = @'
Alias
orders@example.com
returns@example.com
Orders@example.com
accounts@example.com
'@ | ConvertFrom-Csv

$onPilot = @('orders@example.com')
$onOtherRecipients = @('accounts@example.com')
$seen = @{}

foreach ($row in $csv) {
    $a = ([string]$row.Alias).Trim().ToLowerInvariant()
    $decision = if ($a -notmatch '^[a-z0-9._-]+@example[.]com$') {
        'Review format'
    } elseif ($seen.ContainsKey($a)) {
        'Duplicate row'
    } elseif ($a -in $onOtherRecipients) {
        'Conflict'
    } elseif ($a -in $onPilot) {
        'Already present'
    } else {
        'Proposed addition'
    }
    $seen[$a] = $true
    "$a | $decision"
}
```

**Sample output**

```text
orders@example.com | Already present
returns@example.com | Proposed addition
orders@example.com | Duplicate row
accounts@example.com | Conflict
```

Only one row is a candidate for addition. The format check deliberately accepts a narrow range of lab addresses. In a tenant, compare against the actual recipient inventory, including groups and shared mailboxes. Establish where synchronised recipients are managed before applying [approved address changes](https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/manage-user-mailboxes/add-or-remove-email-addresses). Verify that the primary reply address stayed unchanged.

## Stage the move and set a stopping point

1. **Run the pilot.** Check the report for skipped or failed items. For Exchange Online batches, inspect the [individual migration reports](https://learn.microsoft.com/en-us/Exchange/mailbox-migration/manage-migration-batches). Once the pilot mailbox is available at the destination, open each sample item before moving the remaining users.
2. **Check coexistence.** Identify who owns new delivery at each phase. Send a labelled message before switching routing so the final copy can be checked against a known arrival.
3. **Prepare the domain handover.** For a tenant-to-tenant move, identify remaining references to the custom domain on users, aliases and groups. Agree on temporary addressing and who will approve the handover. For a hosted move, confirm that the destination can receive the domain before changing routing.
4. **Pause if the pilot fails.** Hold the remaining batches and leave unmoved users on their existing service. Once a move has completed, reversing DNS alone cannot put changed mailbox data back.
5. **Complete the agreed change.** Record the switch time with its time zone. For tools that support a final delta pass, compare the late items with the destination before retiring the old service.

## Check routing and delivery separately

Compare the published records with the target tenant’s [DNS requirements](https://learn.microsoft.com/en-us/office365/enterprise/external-domain-name-system-records). The following Windows PowerShell checks are read-only. Use a domain you control for the lab. The placeholder does not represent a configured tenant.

```powershell
$domain = 'example.com'
Resolve-DnsName -Name $domain -Type MX
Resolve-DnsName -Name $domain -Type TXT
Resolve-DnsName -Name "autodiscover.$domain" -Type CNAME
Resolve-DnsName -Name "_dmarc.$domain" -Type TXT
```

Check the DKIM selectors shown in the tenant as well. A DNS lookup shows the records returned by that resolver. A received test message shows how a recipient evaluated the message.

| Test | Evidence to collect | If it fails |
| --- | --- | --- |
| External sender to primary address | Arrival in Outlook on the web and a matching trace | Check the route, target recipient and trace time window |
| Same sender to each alias | Every message arrives in the same pilot mailbox | Compare the missing alias with the recipient inventory |
| Pilot to outside recipient | Receipt and expected authentication results | Check the sending path and received headers |
| Delegate opens the shared mailbox | The delegate can open a recent item | Review the delegated rights and session |
| Old and late-arriving messages | Both samples are present | Compare source timestamps with the final copy report |

## Finish at the workstation

One deployment also involved moving Windows 11 Home devices to Pro. I checked the edition and activation first because [Microsoft Entra join](https://learn.microsoft.com/en-us/entra/identity/devices/concept-directory-join) requires a supported edition. Before changing profiles, verify the backup and identify any local-only or personal cloud files.

After the approved join, restart and sign in with the work identity. Run this check in the user’s session.

```powershell
dsregcmd /status |
    Select-String 'AzureAdJoined|DomainJoined|WorkplaceJoined|AzureAdPrt'
```

For a cloud-only join, look for `AzureAdJoined` set to YES and `DomainJoined` set to NO. Interpret the user and sign-in fields using the [device state reference](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd). Outlook sign-in alone cannot demonstrate the Windows join state.

Open a historical message in the desktop client, send a new one and check the reply. Create a dummy file in the work OneDrive folder, open it in the browser, edit it there and check the update on the PC. Test the group-based file access from the pilot account. Compare the original file inventory before releasing the previous profile.

## What the two moves established

In the hosted move, inbound and outbound mail were verified after cutover. The desktop and web clients were checked, and the workstations were joined with their work accounts. In the separate tenant move, mail flow and sign-in were checked, aliases were retained and group memberships were re-established.

For the opening symptom, I would test the failing alias against the primary address from the same sender. If the primary arrives and the alias does not, that comparison gives me a specific recipient to investigate before I touch the Outlook profile.
