---
title: Trace a network outage through a PoE switch and Wi-Fi uplink
description: Use local printing, wired transfers and a two-router survey to isolate a failed switch, a routing boundary or a weak mesh uplink.
---

When several people report that the internet is down, I ask them to repeat one task that normally stays in the building. In one incident, a terminal could no longer reach a nearby printer. Several wired devices had failed together. That gave me a smaller part of the network to check first.

This guide combines the checks from that outage with a separate wireless survey. The final section is a lab plan for a temporary UniFi installation. Pick the branch that matches what still works.

## Start with two paths

First establish how the job reaches the printer. A cloud print queue, a local print server and a workstation sending directly to a printer take different paths. Use a harmless test page with no business data. If the printer cannot feed a sheet or print its own test page, solve that fault first.

For this example the printer and workstation share a subnet. The local print job does not traverse the internet router.

```text
Wired workstation ---- access switch ---- local printer
                            |
                         router -------- internet
                            |
                       second network (only if routed)
```

Try the same local task from a second device, then try an approved external page. On an isolated bench, the following are useful control tests. Leave live uplinks connected.

| What you see | Next check |
| --- | --- |
| Local printing works and the external page fails on several devices | Check the gateway, name resolution and upstream connection separately. |
| One desk loses both tests while the next desk works | Check its cable, link, assigned network and wall port. |
| Several wired desks lose both tests at once | Identify their shared switch, power source and uplink. |
| Internet access works but the printer fails from one area | Compare the route to the printer from each area and check intended isolation. |
| The test page arrives but skips labels | Check stock, calibration and the application's page size. The job reached the printer. |

For an optional Windows check, use [Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection) against one known lab service. The fictional server below hosts a test page over HTTPS. Replace the example hostname with the name of your own authorised lab service.

```powershell
Test-NetConnection -ComputerName portal.lab.example.com -Port 443 -InformationLevel Quiet
```

`True` means the TCP connection succeeded. Open the test page to check the application. A failed name lookup also prevents this test from succeeding, so check the configured name before tracing cables.

## Recover the wired devices first

In the outage, the affected terminals and printers shared a failed Power over Ethernet (PoE) switch. I moved the essential connections to a working switch and verified that the terminals and printers could communicate again.

For a similar recovery, I would label both ends, record the original ports and confirm that the spare ports have the intended network settings. Check available PoE capacity for powered devices. Move one test connection first, verify its address and repeat the original print. Avoid creating a second switch-to-switch path while moving end devices.

**Recorded outcome.** Essential service returned on the spare switch. This was a temporary recovery. A permanent replacement still needs the right port count, power budget and uplink. Account for devices left behind and retest each affected workflow after replacement.

## When both areas have internet access

A separate survey found two independent networks with their own routers and internet services. Two successful speed tests could hide that separation. I sketch each wall port or access point, its switch, the gateway and the service required at that location. An untraced cable gets a question mark.

Here is a fictional worksheet. Network names are deliberately generic.

| Test point | Gateway | Internet | Printer on A |
| --- | --- | --- | --- |
| Wired desk | Router A | Works | Works |
| Wi-Fi near desk | Router A | Works | Works |
| Wi-Fi in a second area | Router B | Works | Unreachable |

Check whether users in the second area should have access at all. A guest client failing to reach the printer may be the intended result. If a route is approved, retest from an allowed client and a guest client that must remain isolated. The survey established the split. No network consolidation was recorded.

## Measure the wireless path separately

Use one client and a dummy file on a wired server that the client is allowed to reach. Keep the transfer direction the same. At each location record which access point the client actually joined, its band, channel, signal and any dropouts. Repeat during a busy period. Measure the internet connection separately.

This offline PowerShell example converts a decimal 100 MB transfer into average megabits per second. The durations are invented so you can reproduce the calculation without a network.

```powershell
$megabytes = 100
$trials = [ordered]@{
    'Wired desk'    = 4
    'Near parent'   = 8
    'Wireless mesh' = 20
    'Wired uplink'  = 10
}
foreach ($trial in $trials.GetEnumerator()) {
    $mbps = [math]::Round(8 * $megabytes / $trial.Value, 1)
    "$($trial.Key) | $mbps Mbps"
}
```

**Sample output**

```text
Wired desk | 200 Mbps
Near parent | 100 Mbps
Wireless mesh | 40 Mbps
Wired uplink | 80 Mbps
```

In this example the last two transfers use the same client at the same desk. The difference makes the access point's uplink worth checking. Repeat the test before attributing it to the mesh. A busy server, a roaming client or a different radio channel can change the result.

## Validate a temporary UniFi mesh and the final cable

1. Start with one wired parent access point. Verify its local transfer and read [Ubiquiti's mesh guidance](https://help.ui.com/hc/en-us/articles/115002262328-Considerations-for-Optimal-Wireless-Mesh-Networks) for the models in use.
2. Adopt the compatible second access point near the parent. Provide suitable power and check which parent and uplink the controller reports. A powered access point can still be using wireless backhaul.
3. Move it into position where it can still hear the parent. Check the uplink again. A client can have a strong signal from the new access point while the link back to the parent is weak.
4. Repeat the transfer, a short walk between coverage areas and the original application test. If the link is unstable, return to the last tested position and record the coverage gap.
5. After cabling, confirm that the controller reports Ethernet and check negotiated link speed. Repeat the same tests and verify that guest isolation still works. Check for any remaining wireless uplinks before changing mesh settings.

For handover, keep the results by location and uplink type. A passing local print, a repeatable transfer and a working external page answer three different questions. The mesh figures above are practice data. There are no measured site speeds or completed cabling claims here.
