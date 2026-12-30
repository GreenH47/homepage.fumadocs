---
title: Trace missing Outlook mail, inbox rules and automatic replies in Exchange Online
description: Follow a message from Exchange Online to the mailbox, check overlapping rules and test automatic responses with controlled senders.
tags: [Microsoft 365, Exchange Online, Troubleshooting]
keywords: ["inbox empty", "outlook not receiving mail", "email not received", "mail stuck in transit", "vacation responder"]
---

“I never received it” can mean the message never reached the mailbox, a rule filed it somewhere unexpected, or the sender never saw the response they expected. I start by asking **which message is missing, and from whose mailbox?**

A booking request and the room’s acceptance are two messages travelling in opposite directions. So are an incoming email and an out-of-office response. Keeping the two directions separate is the quickest way I know to stop chasing the wrong event.

## Choose the right branch

| First observation | Next test |
| --- | --- |
| A message cannot be found anywhere | Trace the incoming message and verify the recipient |
| It appears on the web but not on the desktop | Compare the folder, view and synchronisation on the desktop |
| It is present in a different folder | Review enabled rules in priority order |
| The original arrived but no automatic reply came back | Check the schedule and previous replies to the same sender |
| A meeting invitation appears to vanish | Test a direct room booking and check the resource policy |

For the lab, use a disposable mailbox, two test senders and a separate room mailbox. Use a different subject for each message and note when it was sent. Record the local time, the UTC offset in effect on that date and the expected direction. Daylight saving matters when comparing a Melbourne report with UTC timestamps.

## Start with the transport evidence

Connect to an authorised Exchange Online PowerShell session. Replace the placeholder with a test mailbox. The following read-only sample counts statuses over the last two hours, without printing subjects, senders or message identifiers.

```powershell
$mailbox = 'away@example.com'
$end = [datetime]::UtcNow
$window = @{
    StartDate = $end.AddHours(-2)
    EndDate = $end
    ErrorAction = 'Stop'
}
$incoming = @(Get-MessageTraceV2 @window -RecipientAddress $mailbox)
$outgoing = @(Get-MessageTraceV2 @window -SenderAddress $mailbox)

foreach ($direction in 'Incoming','Outgoing') {
    if ($direction -eq 'Incoming') { $items = $incoming } else { $items = $outgoing }
    "$direction total: $($items.Count)"
    $items | Group-Object Status | Select-Object Name, Count
}
```

The summary is for a quiet test mailbox. If the service returns no matching events, check the time window and address, allow for trace processing and review [Get-MessageTraceV2 limits](https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/get-messagetracev2). On a busy mailbox, narrow the search and examine the relevant trace privately. An aggregate cannot prove a particular message was delivered.

A delivery result tells me to look at the destination mailbox next. I check all folders in Outlook on the web before rebuilding a client profile.

## Reproduce a disappearing message

Create two folders in the test mailbox called **Reports** and **Lab**. In [Outlook’s rule editor](https://support.microsoft.com/en-us/outlook/mail/manage-email-messages-by-using-rules-in-outlook), add a rule that moves subjects containing `Weekly` to Reports and a second rule that moves subjects containing `Lab` to Lab. Enable **Stop processing more rules** for the first rule.

Send the following as fresh messages. The table gives the expected result for this lab.

| Subject | Weekly rule first | Lab rule first, with its stop condition enabled |
| --- | --- | --- |
| Weekly totals | Reports | Reports |
| Lab inventory | Lab | Lab |
| Weekly Lab inventory | Reports | Lab |

The third subject is the useful test. Sending only the first two messages would make both configurations appear identical. [Rule order and the stop condition](https://support.microsoft.com/en-us/outlook/mail/stop-processing-more-rules-in-outlook) explain why the combined subject changes folders.

For an existing mailbox I review its rules before making changes. This command keeps rule names, addresses and actual folder paths out of the output.

```powershell
Get-InboxRule -Mailbox 'away@example.com' -ErrorAction Stop |
    Sort-Object Priority |
    Select-Object Priority, Enabled, StopProcessingRules,
        @{Name='MovesMail'; Expression={ $null -ne $_.MoveToFolder }}
```

Compare the conditions and exceptions of enabled rules privately using [Get-InboxRule](https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/get-inboxrule) or the rule editor. Send a second message with the trigger removed. If the behaviour only occurs with the desktop client open, look for a client-side rule. Remove the lab rules and confirm a final combined message stays in the inbox.

## Test an out-of-office response

Suppose all three incoming messages arrived, but only two replies were observed. The missing reply might be expected.

```powershell
Get-MailboxAutoReplyConfiguration -Identity 'away@example.com' |
    Select-Object AutoReplyState, StartTime, EndTime, ExternalAudience
```

Confirm the schedule was active when the original message arrived. If the sender is external, check that the configured audience includes that sender. During a single absence, [Exchange normally replies once to each sender](https://learn.microsoft.com/en-us/troubleshoot/exchange/client-connectivity/one-reply-sent-sender).

Here is a small **offline model** for two eligible senders during one uninterrupted absence. It assumes ordinary messages and no delivery failures. It does not inspect a real mailbox.

```powershell
$seen = @{}
foreach ($message in 'A1','A2','B1') {
    $sender = $message.Substring(0,1)
    $expected = if ($seen.ContainsKey($sender)) { 'No repeat' } else { 'Reply' }
    $seen[$sender] = $true
    "$message | $expected"
}
```

**Sample output**

```text
A1 | Reply
A2 | No repeat
B1 | Reply
```

Repeat the sequence using two controlled senders. Compare each inbound event with the outbound recipient and time. Confirm the response in the sender’s mailbox. A normal sent message to the same recipient can otherwise be mistaken for an automatic reply.

## Follow a meeting request to the room

A resource can accept a direct invitation while remaining absent from the room picker. Test both paths. For this exercise use one [room mailbox](https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/manage-resource-mailboxes), a room list and two organisers.

```powershell
$room = 'lab-room@example.com'
$resource = Get-Mailbox -Identity $room -ErrorAction Stop
$resource | Select-Object RecipientTypeDetails, HiddenFromAddressListsEnabled

$members = Get-DistributionGroupMember -Identity 'Lab Rooms' -ResultSize Unlimited -ErrorAction Stop
"Listed in room group: $($resource.PrimarySmtpAddress -in $members.PrimarySmtpAddress)"

Get-CalendarProcessing -Identity $room |
    Select-Object AutomateProcessing, AllowConflicts, BookingWindowInDays
```

1. Send a direct invitation for a free slot inside the allowed booking window. Check the resource response and calendar.
2. Use the room picker for a second slot. If direct booking works but discovery fails, review the room list, visibility and expected location.
3. From the second organiser, try the original time. Compare the decision with the [booking policy](https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/get-calendarprocessing). A decline can be the intended result.
4. Check what the second organiser can see. Free/busy access may be sufficient even if the event details are hidden.
5. Cancel the test bookings and confirm that the slots become free.

## Record a result that another technician can reproduce

For the rule exercise, a useful handover would report all three subjects. With Weekly first, **Weekly totals** and **Weekly Lab inventory** went to Reports. **Lab inventory** went to Lab. After reversing the order and enabling the stop condition on the Lab rule, only **Weekly Lab inventory** changed destination. It went to Lab. With both rules removed, a fresh combined message stayed in the inbox.

For an automatic response, record whether it was expected, generated and received as three separate observations. If an event is still missing, leave that step open. The examples above describe controlled lab tests.
