---
title: Replace an SSD and rebuild a ZFS mirror on Proxmox VE
description: Check SMART data, update Samsung SSD firmware and track the ZFS mirror rebuild after replacing an M.2 drive.
tags: [Proxmox, Hardware, Storage]
keywords: ["replace failed disk", "zfs resilver"]
---

Before I shut down my Proxmox host, the Samsung 980 PRO I wanted to remove was `/dev/nvme0n1`. When I powered it back on, **that same device name belonged to the only SSD left holding my VM data**.

The replacement took 26 seconds to resilver. The most important part of the job was figuring out which disk ZFS should write to.

My host, **PVE02**, is an HP EliteDesk 800 G6 SFF running Proxmox VE 9. It has an i7-10700, 32 GB of RAM and two independent ZFS mirrors.

|Pool|Drives|Purpose|
|---|---|---|
|`rpool`|2 × Samsung 870 EVO 250 GB SATA|Proxmox OS and local storage|
|`nvme-pool`|2 × Samsung 980 PRO 1 TB NVMe|VM disks and container storage|

I replaced one **data SSD**. Both 870 EVOs stayed in place. Replacing a Proxmox boot disk also involves its partition layout and bootloader, so the whole-disk replacement below applies only to my data mirror.

## Check the disks before opening the case

The 980 PRO ending in `700916B` showed **20% wear**. I had a brand-new 1 TB drive on hand, so I decided to swap it during maintenance. The NVMe `Percentage Used` field estimates how much of the drive’s endurance it has consumed. I wouldn’t use 20% as a replacement threshold.

I ran these commands as root on the Proxmox host. I’ve shortened the serials in the article. Keep the full serials in your own notes.

```bash
lsblk -o NAME,SIZE,MODEL,SERIAL,REV,FSTYPE,MOUNTPOINTS
zpool status -v
zpool list
zfs list
pvesm status
```

I use the first two outputs together. The disk inventory tells me which serial to look for on the physical label. The pool status tells me which disk must stay online.

> **Before starting maintenance**, verify that the surviving mirror member is healthy and that you have a recent, recoverable backup on separate storage. Once one SSD comes out, the other holds the only live copy of the pool.

### Read SMART on both SATA and NVMe

```bash
smartctl -a /dev/sda
smartctl -a /dev/sdb
smartctl -a /dev/nvme0n1
smartctl -a /dev/nvme1n1
```

For the 870 EVOs I checked the reallocated sector, uncorrectable error and CRC error counters. Both drives reported zero for all three. I also checked their extended self-test results. Both completed without error.

To run an extended self-test on the first SATA drive, start it with this command.

```bash
smartctl -t long /dev/sda
```

Wait until the estimated completion time, then check the newest log entry. Repeat for `/dev/sdb`.

```bash
smartctl -l selftest /dev/sda
```

On NVMe, a SMART result of `PASSED` reflects the drive’s critical warning flags. I also read the wear and media error counters. Both installed NVMe drives later reported `PASSED` and `No Self-tests Logged` together. Those are two different checks.

## Update Samsung firmware with Ventoy

I used a [Ventoy USB drive](https://www.ventoy.net/en/doc_start.html) and the bootable ISOs from [Samsung’s firmware downloads](https://semiconductor.samsung.com/consumer-storage/support/tools/). The 980 and 980 PRO have separate images. The 870 EVO and 870 QVO do too.

1. Download the ISO for each exact SSD model. Copy the ISO files directly onto an existing Ventoy USB drive. A fresh Ventoy installation normally erases the selected USB drive.
2. Shut down or migrate the guests, shut down the host cleanly and boot the USB from the firmware boot menu.
3. Select one Samsung ISO in Ventoy. Let the Samsung utility scan the drives. Check the model, serial and current revision against the inventory before confirming an update.
4. Keep power connected until the utility reports completion. Follow its restart instructions and boot the other model’s ISO if needed.
5. Back in Proxmox, check the firmware revision against each serial again.

```bash
lsblk -d -o NAME,SIZE,MODEL,SERIAL,REV
```

An earlier Ventoy attempt left me at a `/ #` shell prompt. I couldn’t tell from the prompt whether an update had run. Comparing the firmware revisions by serial after the maintenance window gave me a clear answer.

|SSD|Before maintenance|After maintenance|
|---|---|---|
|Both 870 EVOs|`SVT02B6Q`|`SVT04B6Q`|
|980 PRO ending in `311574H`|`5B2QGXA7`|`5B2QGXA7`|
|980 PRO ending in `700916B`|`3B2QGXA7`|Removed|
|980 PRO ending in `979037N`|New drive|`5B2QGXA7`|

I could confirm a firmware upgrade on both 870 EVOs because their serials matched across the two inventories. The old 980 PRO running `3B2QGXA7` was the one I removed.

## Swap the M.2 SSD and check the names again

With the EliteDesk shut down and power disconnected, I replaced the 980 PRO ending in `700916B` with the new one ending in `979037N`. For two identical M.2 drives, match the full serial on the label before removing either one.

After booting Proxmox, I repeated the disk inventory and checked the persistent device links.

```bash
lsblk -o NAME,SIZE,MODEL,SERIAL,REV,FSTYPE,MOUNTPOINTS
ls -l /dev/disk/by-id/ | grep 'nvme-Samsung' | grep -v part
zpool status -v nvme-pool
zpool status -g nvme-pool
zpool status -LP nvme-pool
```

Here’s what changed.

|Serial ending|Before shutdown|After reboot|Role|
|---|---|---|---|
|`700916B`|`nvme0n1`|Absent|Removed|
|`311574H`|`nvme1n1`|`nvme0n1`|Surviving copy|
|`979037N`|Absent|`nvme1n1`|Empty replacement|

The surviving drive had a `zfs_member` partition at `/dev/nvme0n1p1`. The new drive had no partitions. Reusing the old device name as my replacement target would have pointed straight at the surviving copy.

I checked both NVMe SMART reports again. These numbers belong to the two drives **installed after the swap**.

|SMART field|Survivor · 311574H|Replacement · 979037N|
|---|---|---|
|Critical warning|`0x00`|`0x00`|
|Available spare|100%|100%|
|Percentage used|20%|0%|
|Power-on hours|9,345|0|
|Data written|48.5 TB|209 MB|
|Temperature|37 °C|39 °C|
|Media and data integrity errors|0|0|

Both original SSDs had shown 20% used. If I’d written down only “replace the drive at 20%”, I would have had no way to tell which one I meant.

## Replace the missing member in the existing pool

Proxmox showed `nvme-pool` as **active** while ZFS reported **DEGRADED**. Both were accurate. The host could still access the VM disks, but only one copy remained.

The `-LP` view resolved the surviving member to its Linux device path. The `-g` view gave me the unique identifier (GUID) of each ZFS device. I needed the one marked `UNAVAIL`.

```text
NAME                     STATE     READ WRITE CKSUM
nvme-pool                DEGRADED     0     0     0
  8103473044862755556    DEGRADED     0     0     0
    8334843973922852568  ONLINE       0     0     0
    8583877935623656458  UNAVAIL      0     0     0
```

I used `8583877935623656458`. The row above it belonged to my surviving SSD. The parent row identified the mirror itself.

For the replacement I used the whole-disk link ending in `979037N_1`. These are the shortened links from my host.

```text
nvme-Samsung_SSD_980_PRO_1TB_…311574H_1 -> ../../nvme0n1
nvme-Samsung_SSD_980_PRO_1TB_…979037N_1 -> ../../nvme1n1
```

The `_1` suffix referred to the NVMe namespace. A link ending in `-part1` would refer to a partition. ZFS could prepare this empty data disk itself.

### Verify the target before writing

The following template uses placeholders. Use your own pool name, the missing member’s GUID and the replacement’s full device link. Run both blocks in the same Bash session.

```bash
old_guid='PASTE_GUID_FROM_UNAVAIL_ROW'
new_disk='/dev/disk/by-id/PASTE_WHOLE_DISK_ID'

readlink -e "$new_disk"
lsblk -o NAME,TYPE,SIZE,MODEL,SERIAL,FSTYPE,MOUNTPOINTS "$new_disk"
zpool status -LP nvme-pool
```

**Stop if the serial is wrong, the disk contains unexpected data, or its partitions appear as an online pool member.** In my case the new disk was an unused 1 TB SSD, the same capacity as the original.

The next command writes to the replacement disk and starts the resilver. It copies the required blocks from the surviving SSD into the replacement.

```bash
zpool replace nvme-pool "$old_guid" "$new_disk"
```

I left out the force flag. If ZFS reports that the target is in use, investigate the device first. Adding another top-level disk would change the pool layout instead of repairing this mirror.

## Watch the resilver, then scrub the pool

```bash
watch -n 2 zpool status -v nvme-pool
```

For a few seconds, `replacing-1` contained both the unavailable GUID and the new SSD marked `(resilvering)`. Once the copy finished, that temporary entry disappeared and both disks were `ONLINE` under `mirror-0`.

```text
scan: resilvered 56.3G in 00:00:26 with 0 errors on Mon Dec 21 17:59:14 2026
```

The pool had only 55.9 GiB allocated. ZFS could skip the unused space on the 1 TB drive, which explains the short rebuild time.

I pressed **Ctrl+C** to exit the monitor. After the resilver completed, I started a scrub to verify checksums across all allocated data in the pool.

```bash
zpool scrub nvme-pool
watch -n 2 zpool status -v nvme-pool
```

The scrub finished 39 seconds later.

```text
scan: scrub repaired 0B in 00:00:39 with 0 errors on Mon Dec 21 18:00:12 2026
```

## Check Proxmox and the backup server

```bash
zpool status -v
zpool list
pvesm status
zpool get ashift,autotrim,autoreplace nvme-pool
zfs get compression,atime,sync,dedup nvme-pool
```

Both pools were `ONLINE`. The two NVMe members had zero read, write and checksum errors. Proxmox still saw the existing storage as active. My settings were intact, including `ashift=12`, `autotrim=on`, `compression=lz4`, `sync=standard` and `dedup=off`.

I also checked the periodic scrub schedule. My timer list showed only the ext and XFS scrub jobs. On Proxmox, ZFS maintenance can run from [cron](https://forum.proxmox.com/threads/zfs-trim-and-scrub.159945/), so I’d check that file before adding a second schedule.

```bash
systemctl list-timers --all | grep -E 'zfs|scrub'
cat /etc/cron.d/zfsutils-linux
systemctl is-active cron
```

[zpool-status.8 — OpenZFS documentation](https://openzfs.github.io/openzfs-docs/man/v2.3/8/zpool-status.8.html)

## References

- [Samsung SSD firmware downloads](https://semiconductor.samsung.com/consumer-storage/support/tools/) and [Firmware Update Utility manual](https://download.semiconductor.samsung.com/resources/user-manual/Firmware_Update_Utility_UserManual.pdf)
- [Ventoy installation and boot instructions](https://www.ventoy.net/en/doc_start.html)
- [smartctl manual](https://manpages.debian.org/trixie/smartmontools/smartctl.8.en.html) and [NVMe health log fields](https://learn.microsoft.com/windows/win32/api/nvme/ns-nvme-nvme_health_info_log)
- [OpenZFS pool status](https://openzfs.github.io/openzfs-docs/man/v2.3/8/zpool-status.8.html), [device replacement](https://openzfs.github.io/openzfs-docs/man/v2.3/8/zpool-replace.8.html) and [scrubbing](https://openzfs.github.io/openzfs-docs/man/v2.3/8/zpool-scrub.8.html)
- [Proxmox VE Administration Guide, changing a failed device](https://pve.proxmox.com/pve-docs/pve-admin-guide.pdf#page=87)