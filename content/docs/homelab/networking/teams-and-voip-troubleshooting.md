---
title: Troubleshoot Teams screen sharing and incoming VoIP calls
description: Compare wired, Wi-Fi and hotspot calls, then trace an incoming phone call from the provider to the handset and test two-way audio.
tags: [Networking, Troubleshooting]
keywords: ["phone not ringing", "cannot receive calls", "one way audio", "frozen screen share", "teams call quality"]
---

Start by asking what each person saw or heard. A meeting can stay connected while the shared screen freezes. A phone can register and make calls while an incoming call never reaches it. Each symptom needs a different test.

For a meeting that connects but freezes, [compare the media streams](#teams-starts-normally-and-then-sharing-stalls). For a phone that does not ring, [trace three test calls](#the-phone-can-call-out-but-incoming-calls-do-not-ring). Both sections explain how to verify the result.

## Establish the last thing that worked

Use authorised test accounts, a blank document and willing test participants. Keep precise times in the private support log, including the time zone. In the shareable worksheet use relative times and labels such as A and B. Leave out numbers, meeting links, user names and screenshots of call history.

| Observation | Start here |
| --- | --- |
| Audio continues while the shared screen freezes | Compare the affected screen stream across calls. |
| Video and sharing fail on both wired and wireless connections | Check what those paths share and try a second client. |
| An external caller hears ringing but the handset stays silent | Check which destination the phone system selected. |
| The handset rings and the call connects but only one side hears audio | Record the failed audio direction and compare with an internal call. |

## Teams starts normally and then sharing stalls

In the Teams case, camera video and screen sharing were unreliable on the wired network and Wi-Fi. A mobile hotspot appeared to help. A separate connectivity test reported no media errors and zero packet loss during its sample. The failing meeting and that sample covered different periods.

### Repeat one short meeting

1. On a wired connection, join a private meeting. Speak in both directions, turn on video and share a blank document. Type a short sequence of numbers. Ask the remote participant which number they can see.
2. Record the time of the first stale frame, whether the camera also froze and whether speech continued. Have the remote participant confirm when the screen catches up.
3. Repeat over Wi-Fi on the same network, then on an approved hotspot. Use the same device, client version, participant, document and test duration. Confirm which connection carries each call.
4. Repeat in reverse order. If only the first run fails each time, consider startup or timing effects before blaming a connection.

A hotspot changes both the local access network and the upstream path. If the symptom returns on both office connections, compare their common gateway, upstream service and any shared traffic policies. If the issue follows the device everywhere, repeat with another client before changing network settings.

### Compare the actual streams

With the appropriate support role, open [Teams Call Analytics](https://learn.microsoft.com/en-us/microsoftteams/use-call-analytics-to-troubleshoot-poor-call-quality) and match the affected session to the private time record. Compare the available screen sharing, camera and audio data with the successful session. Look at packet loss, jitter, round-trip time and device information for the affected direction. Mark missing measurements as unavailable. A blank entry cannot establish zero loss.

**Recorded outcome.** The change of network gave a useful comparison. The cause remained open. No firewall change was proven necessary. To verify a fix, repeat the original sharing sequence after one change and run it again during the period when the symptom usually appears.

## The phone can call out but incoming calls do not ring

In the separate phone case, the endpoint registered and placed outbound calls. Incoming calls to its assigned number failed to ring it. Changing the transport setting did not resolve the fault. Keep a record of the original configuration and avoid changing several settings between calls.

### Check the handset and the route

For a cordless setup, check that the base lists the paired handset. Then check which registered VoIP account is assigned to ring that handset. A paired handset can still stay silent when the base sends calls to a different device.

Use two test extensions and an approved external test number. B is the handset under test.

| Call | What to establish |
| --- | --- |
| Extension A calls B directly | Can the local phone system reach the right handset? |
| B calls an external test number | Does the outbound route work, including audio in both directions? |
| The external test number calls B's assigned number | Does the incoming route reach B or the intended group? |

Match the failed inbound test by time in the phone system's call history. If there is no entry, confirm the time zone, logging window and incoming number assignment before asking the provider to trace that test. If an entry exists, follow the selected destination and the endpoint response.

For a group destination, call the group internally and compare it with the direct extension call. Check membership, office hours, diversion and the no-answer destination. If the call reached the handset, ask both people to speak in turn before marking it successful.

### Turn a test sheet into a short handover

This offline PowerShell example uses fictional calls. A dash means the test never reached that step. A caller hearing a ring tone does not count as the destination ringing.

```powershell
$calls = @'
Path,Rang,Answered,CallerHeard,RecipientHeard
Internal,yes,yes,yes,yes
Outbound,yes,yes,yes,yes
Inbound,no,-,-,-
Retest,yes,yes,no,yes
'@ | ConvertFrom-Csv

foreach ($call in $calls) {
    $result = if ($call.Rang -ne 'yes') {
        'Check destination and route'
    } elseif ($call.Answered -ne 'yes') {
        'Check answer and diversion'
    } elseif ($call.CallerHeard -ne 'yes' -or $call.RecipientHeard -ne 'yes') {
        'Verify both audio directions'
    } else {
        'Passed'
    }
    "$($call.Path) | $result"
}
```

**Sample output**

```text
Internal | Passed
Outbound | Passed
Inbound | Check destination and route
Retest | Verify both audio directions
```

The invented retest shows why a ring alone is insufficient. The caller still could not hear the recipient. A useful handover states the last confirmed event and the next person who can verify the missing step.

**Recorded outcome.** The inbound case was open at handover. To verify the fix, repeat an external call, confirm that the correct handset rings, answer it and verify both audio directions. If the number uses a schedule, also verify the intended destination outside the active period.
