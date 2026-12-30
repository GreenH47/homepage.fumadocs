---
title: Why small WordPress uploads worked while larger files failed
description: Trace a WordPress disk write error through PHP limits, temporary storage and directory permissions, then repeat the failed upload.
tags: [Self-hosting, Troubleshooting]
keywords: ["media library error", "failed to write file to disk", "large uploads fail", "php temp folder"]
---

A small image appeared in the WordPress media library immediately. A larger video stopped with **Failed to write file to disk**. Raising the PHP limits did nothing. The hosting dashboard showed plenty of free space at the top of the page. Further down, the temporary storage told a different story.

## Reproduce the problem with two files

For a lab reproduction, prepare a small image and a larger disposable video of a type the site accepts. Use the same account, browser, site and upload screen for both. Record the size, the time of each attempt and the exact error. Check whether the file appears in the library and whether it opens.

Keep the failing file for the final retest. If you replace it with a smaller file after each change, it becomes difficult to tell which change mattered.

## Follow the file before it reaches the media library

A browser sends a request containing the file and additional form data. [PHP handles the upload](https://www.php.net/manual/en/features.file-upload.post-method.php) using a temporary location. The application then needs somewhere to store the media permanently. Those locations can have different space limits, permissions and owners.

[PHP's upload error list](https://www.php.net/manual/en/features.file-upload.errors.php) distinguishes an oversized file, a missing temporary directory and a disk write failure. A write failure corresponds to `UPLOAD_ERR_CANT_WRITE`, code 7. The WordPress message gave me a direction to investigate. It did not identify which filesystem had failed.

| Check | What happened in this case | What I learned |
| --- | --- | --- |
| PHP limits | Increasing the upload and request limits still produced the same error. | A second increase would give little new information. |
| WordPress temporary directory | The configured directory existed and was writable. The video still failed. | Check where PHP first receives the file. |
| Application logs | Resolving unrelated log errors left the upload failure unchanged. | Match errors to the time of the test before following them. |
| Host storage | Root was at 49% usage. Both temporary paths showed 97%. | Identify which filesystem supplies space during the upload. |

The dashboard showed 49% usage for `/` and 97% for both `/tmp` and `/var/tmp`. That made the temporary paths the next place to check.

## Identify the storage used by the web process

Confirm the effective `upload_max_filesize`, `post_max_size` and [`upload_tmp_dir`](https://www.php.net/manual/en/ini.core.php#ini.upload-tmp-dir) in the web runtime for this site. The request needs room for form overhead as well as the file. A command-line PHP process may be using a different configuration. Use the hosting controls or an approved private diagnostic view.

On a Linux lab host these read-only commands show which filesystems back the common temporary paths. Check the actual configured upload directory and final media directory too, from the same environment the application uses.

```bash
df -h / /tmp /var/tmp
df -i / /tmp /var/tmp
findmnt --target /tmp
findmnt --target /var/tmp
```

Read the **available** value in [`df`](https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html) alongside the percentage. Check inodes if new files cannot be created despite available bytes. Compare the backing devices and mount points. When the two paths share the same storage pool, counting both free-space values overstates the capacity. Also check account quotas if the host has room but the site still cannot write.

## Work through a capacity example

Here is an offline Python 3 exercise. Assume two simultaneous uploads of 40 MiB each and a 20 MiB reserve for other work on one temporary filesystem. Those numbers are invented. The reserve is an exercise assumption, and the script never opens a file.

```python
uploads_mib = [40, 40]
reserve_mib = 20
required = sum(uploads_mib) + reserve_mib

for stage, available in [("Before", 70), ("After", 250)]:
    margin = available - required
    print(f"{stage} | need {required} MiB | margin {margin:+d} MiB")
```

**Sample output**

```text
Before | need 100 MiB | margin -30 MiB
After | need 100 MiB | margin +150 MiB
```

The first run falls short of the planned margin even though one file might fit. The second leaves room under those assumptions. Concurrent requests, media processing and other jobs can change the peak. This calculation helps decide what to measure during a retest.

## What fixed it and what I would monitor

After clearing stale temporary files, I uploaded the **same video** successfully. That is the confirmed outcome. The percentage on the dashboard alone would have been insufficient evidence.

For a repeat incident, inspect the age and application ownership of cleanup candidates privately. Confirm the retention policy and check for active uploads and jobs before removing anything. Recheck available space, repeat both uploads, open the media and confirm that a fresh disk write error did not appear. Review any temporary limit increases separately.

I added scheduled housekeeping. To check that it keeps working, compare available space before and after the job and during a busy upload window. If space drops back rapidly, identify which process is accumulating files before shortening the cleanup interval. Keep directory listings, paths that identify accounts and raw server logs out of the published example.
