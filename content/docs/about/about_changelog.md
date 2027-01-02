---
title: Homepage changelog
description: Dated changes to Green Huang’s homepage and blog, from MkDocs on GitHub Pages to Next.js and Fumadocs.
---

## 2027-01-02 · Responsive images and caching

- Capped optimised images at 1920px, added a 1280px option and kept the 750px and 1200px options for phones. Readers can still [zoom in on the original screenshot](./about_site_building.md#responsive-screenshots).
- Raised the minimum cache lifetime for optimised images from four hours to seven days. The Docker cache remains temporary.

## 2027-01-01 · Homepage profile and skills

- The [introduction](/#hero) and [employment history](/#employment) now cover IT reviews and maintenance for small and medium-sized businesses, Microsoft 365 migrations, retail point-of-sale installations and remote support for store networks.
- [About me](/#about) describes how a spare switch restored receipt printing and links to the [build timings](../homelab/linux/faster-secure-arm64-docker-builds.md#where-the-time-went) behind an 85% reduction in this site’s Docker build and push time.
- Added ten [skills](/#Skills) and rewrote all 34 descriptions to explain what each skill does. Select a name with a search icon to find related notes or follow an underlined description to open a guide.
- Searches for `POS`, `POS printer offline` and `point of sale` now put the [network recovery guide](../homelab/networking/office-network-outages-and-wifi.md#recover-the-wired-devices-first) first. Automated checks cover these rankings, keyboard navigation and skill links on desktop and mobile.
- The profile text, section labels and homepage metadata now live in [`src/app/homepage/data.ts`](./about_site_building.md#how-the-homepage-works).

## 2027-01-01 · YouTube videos in notes

- [Video blocks](./about_site_building.md#embed-a-youtube-video) now display 19 videos across 13 notes. The players load as readers scroll and keep playlist positions and start times. Captions and raw Markdown retain the original YouTube links.
- New desktop and mobile checks verify that the players fit the page and match their source links.

## v5.1 · 2026-12-31 · Browse related notes

- Select a skill name or project technology to search for related notes without leaving the homepage. Copy the link to share the same results. Skill descriptions and featured project titles still open the original guides.
- Explore 19 tags and 105 keywords in [Browse tags and keywords](../tags.mdx). Type part of a topic or phrase to filter the list.
- Select a tag below a note’s description to see all notes with that tag. The number shows how many notes you’ll find. Expand **Related searches** to search for a phrase without typing it.
- The homepage and docs now share a footer with the Melbourne build time and a version link to the exact commit. **Back to top** and the previous and next note links are still available.
- Searching for `RMM` now puts the [GLPI guide](../homelab/linux/install-and-setup-GLPI.md#remote-support-with-atera-and-splashtop) first. Automated checks cover shared search links, keyboard navigation and the footer on every public page.
- Broken links across the site now return a [custom 404 page](./about_site_building.md#edit-the-404-page) with the server cat and a search box. Even with JavaScript off, readers can jump straight to the guides for [Wi-Fi outages](../homelab/networking/office-network-outages-and-wifi.md), [missing Outlook mail](../M365/exchange-mail-delivery-and-replies.md) and [PC restarts](../homelab/hardware/workstation-memory-restarts.md).
- The 404 page loads its illustration directly from S3. Its text, search labels, links and shortcuts now live in `NOT_FOUND_PAGE` in `src/app/homepage/data.ts`, alongside the shared footer labels. Browser tests cover keyboard search and the links on desktop and mobile.
- Updated the maintenance instructions to record every change here, document significant features in the [site-building guide](./about_site_building.md) and manage text and image URLs outside the docs in `src/app/homepage/data.ts`.
- New notes get a [tag and keyword review](./about_site_building.md#help-readers-find-a-note). Docs and other pages have separate [folders for manual image uploads](./about_site_building.md#prepare-images-for-manual-upload). Git and Docker ignore both folders.
- Removed the unused ESLint packages, configuration and `pnpm lint` script. The lockfile now lists 290 packages, down from 609. Content checks, production builds and browser tests remain in place.

## v5.0 · 2026-12-30 · Search by topic or symptom

- Choose a tag in search to browse matching notes, then type to narrow the list. **All tags** searches the full public collection, including older notes without tags.
- Added 19 tags across 53 guides and study notes. Choose **Backups** to compare [Proxmox backups](../homelab/proxmox/proxmox-backup-server-setup.md) and [Bitwarden backups](../homelab/self-hosted/Bitwarden-Lite.md).
- Searches for `employee leaving`, `phone not ringing` and `printer feeds two labels` now lead to the [mailbox handover](../M365/m365-user-handover-and-mailbox-storage.md), [incoming call](../homelab/networking/teams-and-voip-troubleshooting.md) and [label printer](../homelab/hardware/label-printer-skips-labels.md) guides. Each note can supply its own search phrases in Markdown.
- Combine a topic with a partial phrase to narrow a search. For example, `Docker vault rec` brings up the Bitwarden guide with its [restore test](../homelab/self-hosted/Bitwarden-Lite.md#test-a-restore).
- On phones, the tag filter sits below the search box to leave room for longer queries. Pressing Enter while results load no longer opens a previous result.
- Local drafts and review copies stay out of the published site, search results, tag list, sitemap and social previews.
- Added checks for tag filters, keyword ranking and keyboard navigation on phones and desktops.
- The homepage footer now links the version number to the exact GitHub commit used for the build. Untagged builds use the latest version in this changelog.
- Shortened the [README](https://github.com/GreenH47/homepage.fumadocs/blob/master/README.md) to cover the site’s framework, local setup and project structure. The build guide now covers [writing and tagging notes](./about_site_building.md#edit-and-check-a-note), [browser checks](./about_site_building.md#browser-checks) and [running the site with Docker](./about_site_building.md#run-with-docker).

## v4.12 · 2026-12-29 · Troubleshooting search, skills and accessibility

- Searching for `no internet`, `computer keeps restarting` or `email not received` now brings up the matching troubleshooting guide first. More specific searches such as `CCNA networking` still find the course notes.
- Linked **PC repair** to the [RAM test](../homelab/hardware/workstation-memory-restarts.md) and **WordPress** to the [media upload checks](../homelab/self-hosted/wordpress-upload-temp-storage.md).
- Added a [sample GLPI ticket](../homelab/linux/install-and-setup-GLPI.md#ticketing-system) for a printer that skips labels. **RMM** opens the [Atera and Splashtop walkthrough](../homelab/linux/install-and-setup-GLPI.md#remote-support-with-atera-and-splashtop).
- Keyboard users can skip the homepage navigation or docs sidebar and move focus straight to the content. Made focus outlines clearer and enlarged touch targets.
- Phones now download smaller employer logos. The Docker Compose health check warms up the search index before the container reports ready.
- Added automated keyboard and accessibility checks on mobile and desktop. GitHub Actions keeps screenshots and traces from failed browser tests for seven days.

## v4.11 · 2026-12-29 · Featured guides, search and sharing

- Updated the homepage skills and featured guides to explain what each one helps readers do. **Networking** now opens the [wired and Wi-Fi outage guide](../homelab/networking/office-network-outages-and-wifi.md). **IT ticketing** and **VoIP** link directly to [GLPI tickets](../homelab/linux/install-and-setup-GLPI.md#ticketing-system) and [incoming call checks](../homelab/networking/teams-and-voip-troubleshooting.md#the-phone-can-call-out-but-incoming-calls-do-not-ring).
- Added links by symptom to the networking guides so readers can jump straight to checks for a failed switch, a slow Wi-Fi uplink, a frozen screen share or a phone that won’t ring.
- Added [template cloning and first-boot checks](../homelab/proxmox/cloud-init.md#clone-the-template). The guide now distinguishes Proxmox’s generated user data from the custom YAML file.
- Corrected the [Microsoft 365 PowerShell examples](../M365/m365-tenant-security.md#block-from-cli) and added a test for external forwarding. My original lab commands are available in expandable sections.
- Added a [Bitwarden Lite restore test](../homelab/self-hosted/Bitwarden-Lite.md#test-a-restore). Backup runs now reject a reused timestamp. Retention previews matching archive and checksum pairs by default and keeps the newest pair.
- Improved search for `Ubuntu template`, `EXO PowerShell` and `Bitwarden restore`. Matching sections appear under the guide without repeated links to the same heading.
- Kept homepage image data out of the search dialog’s JavaScript. Added structured data, a sitemap link in [robots.txt](/robots.txt) and an individual [social preview](./about_site_building.md#social-preview-images) for each note.

## v4.10 · 2026-12-29 · IT support guides and search

- Added nine guides with reproducible scripts and sample output. The [Microsoft 365 guides](../index.mdx#microsoft-365) cover mailbox migration, mail delivery and offboarding.
- Added walkthroughs for [hardware faults](../index.mdx#hardware), [network outages and calls](../index.mdx#networking), [NAS migration](../homelab/windows-server/windows-file-server-migration.md) and [WordPress upload failures](../homelab/self-hosted/wordpress-upload-temp-storage.md).
- Improved search for common support queries such as `NAS migration`, `WiFi outage`, `VoIP` and `RAM test`.
- Made eight core support skills visible on the homepage and linked them to practical examples. **Show more skills** reveals 16 more.
- Added portfolio shortcuts to search and improved results for `tenant security`, `Windows 11` and `Win11`.
- Corrected the [Proxmox VM example](../homelab/proxmox/cloud-init.md), clarified the [Microsoft 365 controls](../M365/m365-tenant-security.md) and made the [Bitwarden Lite scripts](../homelab/self-hosted/Bitwarden-Lite.md#backup-flows) expandable.
- Automated note revision links from Git while preserving the original creation dates of imported notes.
- Added mobile and desktop Chromium checks for navigation, search and guide content. Configured separate GitHub Actions build caches for the site and test images.

## v4.9 · 2026-12-29 · Search and portfolio

### Homepage follow-up

- Removed the education and certification list from **About me** so the troubleshooting example leads directly into **Employment**. [`a300e69`](https://github.com/GreenH47/homepage.fumadocs/commit/a300e69bb2a412936f3fe89c6cea124c6903bdec)
- Moved **Blog** to the first position in the homepage navigation. **Homelab projects** now features [Proxmox cloud-init](../homelab/proxmox/cloud-init.md), [Microsoft 365 tenant security](../M365/m365-tenant-security.md) and [self-hosting Bitwarden Lite](../homelab/self-hosted/Bitwarden-Lite.md). [`a300e69`](https://github.com/GreenH47/homepage.fumadocs/commit/a300e69bb2a412936f3fe89c6cea124c6903bdec)
- Added the Melbourne build time and a link to the Git commit in the homepage footer. The Docker smoke test checks that the link matches the revision built by GitHub Actions. [`a300e69`](https://github.com/GreenH47/homepage.fumadocs/commit/a300e69bb2a412936f3fe89c6cea124c6903bdec)

### Initial release

- Added support for `M365`, `MS365`, `AD`, `K8s`, `PVE`, `PBS` and `SC300` in site search. A search for `M365` previously returned nothing. It now puts the [tenant setup](../M365/setup-m365-tenant.md) and [email security](../M365/m365-tenant-security.md) guides first. [`520833e`](https://github.com/GreenH47/homepage.fumadocs/commit/520833e01cf0fc5929fc80ecb080178d034365fe)
- Ranked matching titles ahead of passing mentions and kept each note’s section links together. Updated the Microsoft 365, Active Directory and Docker guides while preserving existing URLs and section links. [`520833e`](https://github.com/GreenH47/homepage.fumadocs/commit/520833e01cf0fc5929fc80ecb080178d034365fe)
- Moved **About me** and **Employment** above projects and skills. Added a **Work history** shortcut beside the resume, grouped job titles with their dates on mobile and linked directly to recommendations. [`520833e`](https://github.com/GreenH47/homepage.fumadocs/commit/520833e01cf0fc5929fc80ecb080178d034365fe)
- Added a **Homelab projects** section with links to the [ARM64 Docker build](../homelab/linux/faster-secure-arm64-docker-builds.md), [Proxmox ZFS mirror rebuild](../homelab/proxmox/replace-ssd-rebuild-zpool.md) and [second domain controller](../homelab/windows-server/join-second-dc.md). [`520833e`](https://github.com/GreenH47/homepage.fumadocs/commit/520833e01cf0fc5929fc80ecb080178d034365fe)
- Extended the Docker smoke test to check search rankings, section links and featured notes against the sitemap. Tested 45 searches locally and checked the homepage at 13 screen widths in Chrome. [`520833e`](https://github.com/GreenH47/homepage.fumadocs/commit/520833e01cf0fc5929fc80ecb080178d034365fe)

## v4.8 · 2026-12-28 · Turbopack and automated content checks

- Switched production builds to Turbopack and kept Webpack for local development. In one cached Windows comparison, `next build` took 19.5 seconds with Turbopack and 52.8 seconds with Webpack. Both builds produced the same sitemap, links, section IDs and 99 Markdown files. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)
- Verified the production Compose setup on native AMD64 and emulated ARM64. The first ARM64 search timed out while another build was running. On a fresh start the full smoke test passed with the original 15-second timeout. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)
- Added `pnpm check:content` before local and Docker builds. It checks front matter, duplicate routes, internal links, heading anchors, screenshot dimensions and saved Git revisions. The first pass covered 99 notes and 886 screenshot URLs. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)
- Shared the Markdown parser between validation and `pnpm sync:images`. Both commands now recognise reference-style screenshots and skip examples in fenced code blocks. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)
- Added Git line-ending rules and expanded the ignore list for local configuration, credentials and editor files. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)
- Updated the README with local checks and ARM64 deployment steps. Added the first annotated release tag at [v4.7](https://github.com/GreenH47/homepage.fumadocs/tree/v4.7) and retired the old `sync` branch after checking both interview notes against `master`. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)
- Switched the repository licence from MITNC-1.1 to [MITNC-1.0](https://github.com/the-shop/mitnc/blob/v1.1/versions/MITNC-1.0/LICENSE), added Green Huang’s copyright notice and included the licence in the Docker image. [`57d6dc0`](https://github.com/GreenH47/homepage.fumadocs/commit/57d6dc0ea89b7b58672c0abeeb5f91a878b4017d)

## v4.7 · 2026-12-28 · Testing the production Compose setup

- Switched the ARM64 runner to Ubuntu 26.04. CI starts the image it just built with the production Compose file and waits for the health check before testing search, sitemap pages and image optimisation under the deployed resource limits. [`8a2b3fc`](https://github.com/GreenH47/homepage.fumadocs/commit/8a2b3fcb30fed5ae2c1b3051c02d1bda00a2dd2b)
- Updated the [site guide](./about_site_building.md) and [ARM64 build guide](../homelab/linux/faster-secure-arm64-docker-builds.md) with the Compose checks and explained when Fumadocs needed a separate `postinstall` step. [`8a2b3fc`](https://github.com/GreenH47/homepage.fumadocs/commit/8a2b3fcb30fed5ae2c1b3051c02d1bda00a2dd2b)

## v4.6 · 2026-12-28 · Reading and sharing notes

- Moved **Open** beside the creation and update dates and removed the separate **Copy Markdown** button. On small screens, the dates stack beside the menu. [`e9e422b`](https://github.com/GreenH47/homepage.fumadocs/commit/e9e422bb8dbeef054ee4277eecf14ca7cd854c1b)
- Switched to manually maintained commit dates so builds preserve the history of imported notes. Hover over a date to see the Melbourne time. [`e9e422b`](https://github.com/GreenH47/homepage.fumadocs/commit/e9e422bb8dbeef054ee4277eecf14ca7cd854c1b)
- Moved the guides for note dates, screenshots and search to [How this site uses Fumadocs and Next.js](./about_site_building.md). The README now covers requirements and local setup. [`e9e422b`](https://github.com/GreenH47/homepage.fumadocs/commit/e9e422bb8dbeef054ee4277eecf14ca7cd854c1b)
- Replaced the Imgur screenshot in FIT5032 with a link to the original usability article. [`e9e422b`](https://github.com/GreenH47/homepage.fumadocs/commit/e9e422bb8dbeef054ee4277eecf14ca7cd854c1b)
- Added an **Open** menu to view the source on GitHub, read the original Markdown or ask ChatGPT about the page. [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)
- Added swipe and arrow-key navigation for groups of two to five screenshots in the same paragraph. On desktop, select a thumbnail to jump to that image. [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)
- Shortened the mobile header, added section dividers and improved the spacing of tables and quotations. A **Back to top** link follows each note. [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)
- Improved code contrast in both themes and kept the copy button clear of long commands. The site now adjusts heading levels and removes redundant code formatting during the build. The notes still use ordinary Markdown. [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)
- Deferred search until first use and limited the image viewer to pages with screenshots. The browser now waits for a click before loading linked notes. [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)
- Each note now shows its first and latest Git commits in Melbourne time. Select a date to see the commit on GitHub. Earlier notes retain their history from [FIT_STUDY_NOTE](https://github.com/GreenH47/FIT_STUDY_NOTE) and [mynote](https://github.com/GreenH47/mynote). [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)
- Added commit links to earlier changelog entries. [`65ef31e`](https://github.com/GreenH47/homepage.fumadocs/commit/65ef31eccf9e4498d9e64e8a9e1b270bff369c89)

## v4.5 · 2026-12-28 · Fumadocs 17

- Upgraded Fumadocs Core and UI to 17.0.7, Fumadocs MDX to 16.1.7 and Tailwind CSS to 4.3.5. [`95090c6`](https://github.com/GreenH47/homepage.fumadocs/commit/95090c619dd278b7c277f9f5e82ec3d2a8ba6607)
- Moved the notes collection to `src/lib/source.ts`. Each page now loads its content and table of contents on demand. Removed the separate collection generation step from local installs and Docker builds. [`95090c6`](https://github.com/GreenH47/homepage.fumadocs/commit/95090c619dd278b7c277f9f5e82ec3d2a8ba6607)
- Updated the mobile navigation and image viewer for the new layout. Screenshots still load at a size suited to the screen, with the full original fetched when you zoom in. [`95090c6`](https://github.com/GreenH47/homepage.fumadocs/commit/95090c619dd278b7c277f9f5e82ec3d2a8ba6607)
- Verified that all 100 pages kept their URLs and existing section links. Checked search, dark mode and mobile layouts in Chrome. [`95090c6`](https://github.com/GreenH47/homepage.fumadocs/commit/95090c619dd278b7c277f9f5e82ec3d2a8ba6607)

## v4.4 · 2026-12-28 · Mobile blog and faster notes

- Added a Blog link beside my name in the mobile header. Tap my name to return to the homepage from any note. [`d5f5b5d`](https://github.com/GreenH47/homepage.fumadocs/commit/d5f5b5d0549126a390a18a9e21f55f0eb5a18d58)
- Made long links and inline code wrap on narrow screens. Wide tables and code blocks scroll within the article. [`d5f5b5d`](https://github.com/GreenH47/homepage.fumadocs/commit/d5f5b5d0549126a390a18a9e21f55f0eb5a18d58)
- Added image dimensions so the browser can reserve space for screenshots as the page loads. Screenshots load at a size suited to the screen and open at full resolution when tapped. [`d5f5b5d`](https://github.com/GreenH47/homepage.fumadocs/commit/d5f5b5d0549126a390a18a9e21f55f0eb5a18d58)
- Deferred rendering of offscreen code blocks and tables. The sidebar now waits until you select a note before loading it. [`d5f5b5d`](https://github.com/GreenH47/homepage.fumadocs/commit/d5f5b5d0549126a390a18a9e21f55f0eb5a18d58)
- Checked all 100 pages at four screen widths. At 320px, the number of pages that scrolled sideways fell from 19 to zero. [`d5f5b5d`](https://github.com/GreenH47/homepage.fumadocs/commit/d5f5b5d0549126a390a18a9e21f55f0eb5a18d58)
- In a local mobile Lighthouse test, the [FIT5046 notes](../Uni-course-notes/fit5046.md) transferred 638 KiB on first load, down from 1,094 KiB. [`d5f5b5d`](https://github.com/GreenH47/homepage.fumadocs/commit/d5f5b5d0549126a390a18a9e21f55f0eb5a18d58)

## v4.3 · 2026-12-27 · Dark mode and mobile optimisation

- Set the site to follow the device theme by default. The homepage now lets visitors choose Light, Dark or System and remembers their choice. [`3ca79bc`](https://github.com/GreenH47/homepage.fumadocs/commit/3ca79bc1c2adacaf3d58d0df172f68877dadc7a8)
- Improved text contrast and added borders between sections and around cards in both themes. Kept the skills icons transparent and brightened the dark parts of the AWS and Proxmox logos in dark mode. [`3ca79bc`](https://github.com/GreenH47/homepage.fumadocs/commit/3ca79bc1c2adacaf3d58d0df172f68877dadc7a8)
- Moved the portrait beside the introduction on phones to bring the résumé button higher up the page. Adjusted the skills grid, cards and contact details to fit narrow screens. [`3ca79bc`](https://github.com/GreenH47/homepage.fumadocs/commit/3ca79bc1c2adacaf3d58d0df172f68877dadc7a8)
- Added smaller image sizes for portraits, logos and avatars. In a local test at 390px wide with a 2× display, the homepage hero image dropped from 108 KB to 17 KB. [`3ca79bc`](https://github.com/GreenH47/homepage.fumadocs/commit/3ca79bc1c2adacaf3d58d0df172f68877dadc7a8)
- Updated the introduction and About me section to reflect my Level 1 and 2 IT support work in Melbourne. Added my Monash degree, AWS and Kubernetes certifications, and a link to my Proxmox lab. [`bb33860`](https://github.com/GreenH47/homepage.fumadocs/commit/bb338602262eccae35f9a6e3162b67811606ec40) [`712009a`](https://github.com/GreenH47/homepage.fumadocs/commit/712009a1bdd92f868ae1c53fb74f91bbe39b1c34)
- Grouped the skills by where I use them, from client support and networking to homelab projects, automation and web development. [`bb33860`](https://github.com/GreenH47/homepage.fumadocs/commit/bb338602262eccae35f9a6e3162b67811606ec40)
- Added VoIP and a short explanation for each of the 24 skills. Select an icon, name or description to open a guide to that technology. [`bb33860`](https://github.com/GreenH47/homepage.fumadocs/commit/bb338602262eccae35f9a6e3162b67811606ec40)

## v4.2 · 2026-12-27 · S3 images

- Moved 34 homepage images to S3 and centralised their URLs in `src/app/homepage/data.ts`. Added versioned URLs for both portraits and the WeChat and Proxmox icons to bypass older cached copies. [`fed28bc`](https://github.com/GreenH47/homepage.fumadocs/commit/fed28bc057d3b8ec2db8f3c00763a3618de9addb)
- Updated 12 image links across the LeetCode and SC-300 notes to use 11 files under `s3.greenhuang.com/docs/others/`. Removed the three previous image sources from the Next.js configuration. [`fed28bc`](https://github.com/GreenH47/homepage.fumadocs/commit/fed28bc057d3b8ec2db8f3c00763a3618de9addb)
- Removed the last local logo and the Docker steps that copied `public/`. The smoke test now checks image optimisation using an image from the homepage. [`fed28bc`](https://github.com/GreenH47/homepage.fumadocs/commit/fed28bc057d3b8ec2db8f3c00763a3618de9addb)

## v4.1 · 2026-12-27 · Link fixes, cleanup and SEO

- Fixed 79 broken section links and three broken page links in the Markdown notes. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)
- Removed the duplicate [Git guide](../computer-science-note/Git.md) and updated links to the [SC-300 notes](../certification/Microsoft/sc-300/sc-300.md). Both retired URLs now return 404. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)
- Sorted jobs by most recent role, shortened the descriptions and corrected the names shown on recommendations. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)
- Removed 34 unused images and moved 33 imported images to `src/assets/` to avoid packaging them twice in Docker. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)
- Retired the legacy Tailwind configuration and example Dockerfile. Migrated ESLint to flat config and added `pnpm lint`. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)
- Updated the homepage title and description, added image alt text and enabled canonical URLs and social previews across the site. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)
- Expanded the Docker smoke test to check every sitemap URL, its canonical link and its Open Graph image. [`c0cfa62`](https://github.com/GreenH47/homepage.fumadocs/commit/c0cfa62d160041f5bf4bb9628870f2f84e918ec5)

## v4.0 · 2026-12-26 · AI-assisted refactor

- Refactored the homepage to render sections on the server. Only the email copy button in those sections needs client-side JavaScript. [`5c6775e`](https://github.com/GreenH47/homepage.fumadocs/commit/5c6775e67b1f5b8da76258efbd2034d0ae871145)
- Replaced the employment toggle with native HTML `<details>` and `<summary>` elements. [`5c6775e`](https://github.com/GreenH47/homepage.fumadocs/commit/5c6775e67b1f5b8da76258efbd2034d0ae871145)
- Grouped homepage components under `src/app/homepage/` and centralised the resume, favicon and social links in `data.ts`. Both resume links now open the same PDF. [`5c6775e`](https://github.com/GreenH47/homepage.fumadocs/commit/5c6775e67b1f5b8da76258efbd2034d0ae871145)
- Switched the WeChat SVG to `next/image` and removed six direct dependencies, including `react-inlinesvg`, Radix Dialog and the Tailwind CLI. [`5c6775e`](https://github.com/GreenH47/homepage.fumadocs/commit/5c6775e67b1f5b8da76258efbd2034d0ae871145)
- Replaced static sitemap files with a Next.js sitemap generated from the homepage and blog pages. [`120d68e`](https://github.com/GreenH47/homepage.fumadocs/commit/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf)
- Moved Docker builds to a native ARM64 runner, [cutting the GitHub Actions job from 11m 29s to 1m 42s](../homelab/linux/faster-secure-arm64-docker-builds.md). [`120d68e`](https://github.com/GreenH47/homepage.fumadocs/commit/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf) [`0e7df34`](https://github.com/GreenH47/homepage.fumadocs/commit/0e7df34a14aaf05171affd79fba43ac0483fa5c6)

## v3.4 · 2026-12-26 · Blog navigation

- Reorganised the blog index by topic. [`f0082fd`](https://github.com/GreenH47/homepage.fumadocs/commit/f0082fd9c690cadc2de41113cbe977968254d23a)
- Rewrote page titles and descriptions to make search results easier to scan. [`467e8e6`](https://github.com/GreenH47/homepage.fumadocs/commit/467e8e6b112365c119de9e5044d07712d3c6e68f)

## v3.3 · 2026-11-30 · Homelab guides

- Added a guide to [backing up Proxmox VMs](../homelab/proxmox/proxmox-backup-server-setup.md). [`f287edb`](https://github.com/GreenH47/homepage.fumadocs/commit/f287edb0919971b88d5bb01db6bcb9f6b0a2afba)
- Documented how to [deploy PostgreSQL with Pigsty](../homelab/postgresql/pigsty-dbaas.md). [`e1cba7b`](https://github.com/GreenH47/homepage.fumadocs/commit/e1cba7bc2c7bb46a35a4243b79d5b08b46c99be1)
- Added a guide to [joining a Linux VM to Active Directory](../homelab/linux/linux-join-domain.md). [`3d75194`](https://github.com/GreenH47/homepage.fumadocs/commit/3d75194513a602cc7f983c33ed941250f4af6f28) [`b2dd31d`](https://github.com/GreenH47/homepage.fumadocs/commit/b2dd31daf2c35ed101d4f02b4d2b05d3c413828b)

## v3.2 · 2025-08-05 · S3 and pnpm

- Moved blog images to S3. [`6941ae6`](https://github.com/GreenH47/homepage.fumadocs/commit/6941ae64f5b534d8e63088a30e020919ad748b18)
- Switched the Docker build to pnpm. [`ecef092`](https://github.com/GreenH47/homepage.fumadocs/commit/ecef092e9c4c2586a72eaf5d4ada767f50b3378f)

## v3.1 · 2025-07-01 · Markdown migration

- Migrated university and homelab notes from the original MkDocs site to `content/docs/`, including the [GLPI setup guide](../homelab/linux/install-and-setup-GLPI.md). [`4d14d93`](https://github.com/GreenH47/mynote/commit/4d14d9307f9ef9141bd2082ae73a84d4d20106b1) [`f278e44`](https://github.com/GreenH47/homepage.fumadocs/commit/f278e4406698301b75ac55f57dc99d80a1d567f3)

## v3.0 · 2025-06-18 · Homepage and blog

- Combined the Next.js portfolio and Fumadocs blog in [GreenH47/homepage.fumadocs](https://github.com/GreenH47/homepage.fumadocs). [`777ba1b`](https://github.com/GreenH47/homepage.fumadocs/commit/777ba1b4b316a6380e9f217fe4794a07058bff0d)
- Kept the [homepage](/) at `/` and added a [searchable blog](/docs) at `/docs` for Markdown and MDX files. [`26122d1`](https://github.com/GreenH47/homepage.fumadocs/commit/26122d14823338e8b15f8616c52af1319363ca27) [`777ba1b`](https://github.com/GreenH47/homepage.fumadocs/commit/777ba1b4b316a6380e9f217fe4794a07058bff0d)
- Fixed dark mode across the homepage sections. [`0ad7c8a`](https://github.com/GreenH47/homepage.fumadocs/commit/0ad7c8abfd01ed9e6d3b60e05aa3c8911196c6a8)

## v2.2 · 2025-05-01 · CV and projects

- Updated the CV and recommendations and added the Dell PowerEdge homelab project to the portfolio. [`11011b0`](https://github.com/GreenH47/Green.homepage/commit/11011b05e809a0246348c0cae42beaca52a7b65e) [`ca6e0a8`](https://github.com/GreenH47/Green.homepage/commit/ca6e0a89455ca20e9db49b0903ac5166c365882e)
- Published the Exchange Server setup guide on the separate MkDocs site. [`624a28d`](https://github.com/GreenH47/mynote/commit/624a28d02061e43ed63d1b717f07026ae4fe14b4)

## v2.1 · 2024-05-29 · Automated deployment

- Configured GitHub Actions to build an ARM64 Docker image, push it to Docker Hub and deploy the portfolio with Docker Compose. [`f4e1d6d`](https://github.com/GreenH47/Green.homepage/commit/f4e1d6d7815ef73d2abf3ae28095bf1c6fec39aa)

## v2.0 · 2024-03-05 · Next.js portfolio

- Forked Sagar Shah’s portfolio to create [GreenH47/Green.homepage](https://github.com/GreenH47/Green.homepage) as a standalone Next.js and Tailwind CSS homepage. Technical notes stayed in `mynote`. [`b3187a2`](https://github.com/shahsagarm/sagarshah.dev/commit/b3187a2b1fcf09b4a56b952e02e9e2bdfddc2df0) [`4e7bdde`](https://github.com/GreenH47/Green.homepage/commit/4e7bdde28345d3e17903b781cb5b544a12388fc7)
- Replaced the original portfolio content with Green Huang’s photos, CV and contact details and packaged the homepage with Docker. [`5d5b57a`](https://github.com/GreenH47/Green.homepage/commit/5d5b57ae1e082ec0e2a46e51ff2dbac876e2963f)

## v1.2 · 2023-06-15 · Exam revision

- Added diagrams and practice material to the [FIT5171 software testing notes](../Uni-course-notes/fit5171.md). [`6b3e186`](https://github.com/GreenH47/mynote/commit/6b3e18613e92dc17a7661853b3e6a285e3526bb1)

## v1.1 · 2022-11-30 · Custom landing page

- Published the FIT5032 notes. [`227d54d`](https://github.com/GreenH47/mynote/commit/227d54d8a0b0ff67ac8dcd595dfeb1a4e3b0e45c)
- Built a landing page with separate sections for university, programming and career notes. [`46870c6`](https://github.com/GreenH47/mynote/commit/46870c6dce8776e61af5d65e841484e537490521)

## v1.0 · 2022-10-31 · MkDocs on GitHub Pages

- Moved from [university notes](../Uni-course-notes/fit5032.md) in [FIT_STUDY_NOTE](https://github.com/GreenH47/FIT_STUDY_NOTE) to a Markdown site in [GreenH47/mynote](https://github.com/GreenH47/mynote). [`e83b472`](https://github.com/GreenH47/FIT_STUDY_NOTE/commit/e83b47225d3047deae66f281c27663603a17341e) [`3d3617c`](https://github.com/GreenH47/mynote/commit/3d3617c2d3f9a7979da6a5c02cecc4a31edb9065)
- Configured MkDocs with the Material theme to generate static HTML. [`3d3617c`](https://github.com/GreenH47/mynote/commit/3d3617c2d3f9a7979da6a5c02cecc4a31edb9065)
- Automated GitHub Pages publishing with GitHub Actions and `mkdocs gh-deploy` on each push. [`20e3051`](https://github.com/GreenH47/mynote/commit/20e30513b1bf620438c8162a9409dd4fa2679103)
