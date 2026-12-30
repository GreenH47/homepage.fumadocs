---
title: Why a label printer skips every second label
description: Use a feed test, a stock measurement and three numbered labels to separate sensor, driver and template problems.
tags: [Hardware, Troubleshooting]
keywords: ["blank labels", "printer feeds two labels", "label alignment", "gap sensor calibration"]
---

One label printed correctly, the next came out blank, and the pattern repeated. A regular gap like this is useful evidence. Before adjusting the template, I want to know whether the printer can find the next label when the computer sends nothing at all.

## Establish a safe test job

Use a spare roll of the same stock and three plain labels numbered 1, 2 and 3. Leave out addresses, order numbers and barcodes. Coordinate with anyone using the queue, let existing jobs finish and hold further submissions during the feed test. Keep a record of the current media and driver settings so you can undo one change at a time.

Look closely at the wasted label. Is it completely blank, does it carry a sliver of the previous label, or does the starting position drift further down the roll? A blank after every good label suggests a different comparison from a gradually moving top margin.

## Start at the printer

Load the roll straight, check that the guides are snug and confirm the media type. A gap, a black mark and continuous stock provide different reference points. Check the sensor position against the printer manual. With the printer ready and the queue idle, press Feed once and mark the stopping position. Repeat several times.

| Observation | Next step |
| --- | --- |
| Each press advances one label to the same position | Send a simple one-page job and check its page size. |
| Feed skips labels or stops partway through one | Inspect loading, sensor alignment and calibration. |
| Feed and a basic job work but one template fails | Check that template's page count, dimensions and margins. |
| A local test works but the shared queue fails | Compare the queue defaults and driver used for the same job. |

If feed is inconsistent, follow the model's media calibration procedure with the actual roll loaded. Use the manufacturer's cleaning instructions if the sensor is obscured. The [Zebra desktop example](https://docs.zebra.com/us/en/printers/desktop/zd421-and-zd621-desktop-printers-user-guide/troubleshooting/resolving-print-issues/issue-labels-are-distorted-in-size-or-print-area-start-position-varies.html) illustrates how media settings affect the starting position. Button sequences vary by model. Repeat the feed test before making any software changes.

## Measure the label and the repeat distance

Measure the printable face separately from the gap. To reduce rounding error, measure from the leading edge of label one to the leading edge of label six and divide by **five** intervals. This gives the physical distance between consecutive starts, often called the pitch.

The following offline PowerShell example uses fictional measurements in millimetres. A ruler shows 160 mm across five intervals. The face is 30 mm long. The test job advances the roll 64 mm between printed numbers.

```powershell
$spanMm = 160
$intervals = 5
$faceMm = 30
$advanceMm = 64
$pitchMm = $spanMm / $intervals
$gapMm = $pitchMm - $faceMm
"Pitch | $pitchMm mm"
"Gap | $gapMm mm"
"Advance | $($advanceMm / $pitchMm) label intervals"
```

**Sample output**

```text
Pitch | 32 mm
Gap | 2 mm
Advance | 2 label intervals
```

Here the print job advances exactly two intervals. If manual feed advances one, inspect whether the application sends an extra blank page or requests a page twice as long as intended. Check the driver's definition of label height and gap before entering a value. Putting the full pitch into a field that expects face height can count the gap twice.

## Follow the job through Windows and the application

On a Windows lab client with PrintManagement available, replace the fictional queue name with a test queue. [Get-PrintConfiguration](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printconfiguration) checks default settings and [Get-PrintJob](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printjob) checks outstanding jobs. This example returns a count so that document names stay out of the worksheet.

```powershell
$queue = 'Lab Labels'
Get-PrintConfiguration -PrinterName $queue -ErrorAction Stop |
    Select-Object PaperSize, DuplexingMode
$jobs = @(Get-PrintJob -PrinterName $queue -ErrorAction Stop)
"Jobs still queued | $($jobs.Count)"
```

A generic custom paper size may hide the actual dimensions. Open the driver preferences and compare the dimensions with the selected form in the application. Preview a single record. Look for a trailing empty page, an oversized footer, extra copies, scaling or a page break after the last field.

Send the same three records first from a plain single-label layout and then from the normal template. Keep stock, queue, orientation and printer fixed. If both layouts fail only through a shared queue, compare the working and shared driver settings before changing the sensor again.

## Decide whether the issue is resolved

A passing run prints 1, 2 and 3 on consecutive labels, keeps the same top margin and stops ready for the fourth. Repeat from the original application with fresh dummy input. Restore normal submissions after testing and document which setting changed.

**Recorded outcome.** The original report established the alternating blank labels. The cause and a passing retest were still unconfirmed. The measurements above demonstrate how to narrow that down. They are illustrative and were never measured on the affected printer.
