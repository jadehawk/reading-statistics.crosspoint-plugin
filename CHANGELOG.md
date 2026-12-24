# Changelog

## 0.1.26

- Full: sync pre-rendered, bounded server cover bitmaps by canonical book ID; use them offline in the book views.

- Full: use the paired server's authoritative logical books, excluding unmatched local history; use canonical titles and series while retaining local cover and open actions. Universal native binary unchanged.

## 0.1.25

- Full: combine local and paired reading history in Books, group linked IDs, and show server-only details offline after refresh. Universal binary unchanged.

## 0.1.24

- Full: show combined, last-synced reading progress and per-book statistics from the updated Techy-Notes paired server API, with offline SD-card snapshots and local fallback.
- Full: Books > Local retains both started and finished books; choose Reading Stats to reuse the Current Book layout for a selected title.
- No remote raw history is imported; failed cache refreshes keep the previous complete snapshot. Universal retains its existing 101 KiB native binary; Full retains 448 KiB.

## 0.1.23

- Both variants: adapt pairing layout to shorter screens, reserve uninterrupted QR space and keep the pairing action separate; fit labels to available space.
- Full: adapt native sleep-overlay rendering to the EEGO A4 panel and preserve existing native panel support.
- Both variants: reduce history-upload memory pressure; the matching Razor-Crest firmware transport fix is required for the TLS heap regression.
- Universal and Full retain their existing 101 KiB and 448 KiB guest allocations.

## 0.1.22

- Fix Metalio E-Ink 4 Plus transparent sleep overlays: use the physical 684 × 1216 canvas even when Dessen reports a smaller drawable area, scale typography, row spacing and decorations, and preserve the selected position and wallpaper.
- Add native-resolution Metalio Plus WebUI device profiles to both variants and preserve the selected profile across native edits. Full manual and automatic overlay refresh use the same panel detection.
- Tested on Metalio Plus hardware; 252 native overlay combinations and the exact 454 × 802 drawable-area regression passed. Full allocation remains 448 KiB; Universal native binary and its 101 KiB allocation remain unchanged.
- Full statistics sleep-screen captures on Razor-Crest also require the matching firmware framebuffer fix; that fix is separate from this plugin release.

## 0.1.21

- Both native variants: retain server statistics and last refresh time across plugin launches by avoiding unnecessary pairing-token writes. Bind legacy tokens before writing the overview cache. Automatic refresh now checks for a missing cache or a cache at least 12 hours old. Manual refresh remains available at any time. Guest allocations unchanged (101 KiB Universal, 448 KiB Full).

## 0.1.20

- Full: improve Metalio E-Ink 4 Plus typography with bundled Noto Sans semibold and extra-bold bitmap fonts, consistent labels and unclipped settings. Other devices retain native fonts. Full guest allocation is now 448 KiB and requires at least 2 MiB PSRAM. Universal executable and its 101 KiB allocation are unchanged; two small placeholders satisfy the identical-path variant packaging contract.

## 0.1.19

- Full: automatically regenerate an existing Reading Statistics sleep overlay after successful native server refresh, automatic refresh or Upload & Refresh. Keep the selected statistics source, goals, appearance and ownership protections; preserve the previous PNG on sync failure. No additional Wi-Fi request. Universal native binary unchanged (101 KiB); Full allocation unchanged (132 KiB).

## 0.1.18

- Set a yearly book goal offline in the WebUI or Full native editor. Annual progress is shown only with valid year-specific completion counts. Native Techy-Notes PIN pairing supports the new paired overview completion fields; older servers remain compatible. Universal native binary unchanged.

## 0.1.17

- One plugin identity and version with two validated packages: Universal (101 KiB guest allocation) and Full (132 KiB, for compatible readers reporting at least 2 MiB PSRAM). Both include the responsive browser WebUI. Older installers retain the Universal fallback.
- Browse local reading statistics, books, calendar and reading activity in the WebUI, with optional read-only CrossPoint Sync or Techy-Notes Sync statistics. Browser credentials remain in memory by default; remembered login is explicitly opt-in.
- Create transparent sleep overlays with selected statistics, daily/yearly goals where available, three positions, independent paper borders and decorators. Full adds the native editor with touch-friendly spacing, a dedicated configuration section and status messages; Universal configures overlays through the WebUI.
- Preserve original wallpapers and persistent overlay ownership across updates or reinstallations; migrate verified legacy backups, recover interrupted writes and protect unknown images.
- Full adds validated history checkpoint replay and persistent native book caches; Universal retains the compact native history parser and lightweight cover fallback.
- Improve native settings, focus shading, progress feedback, pairing recovery, history import and resumable synchronization on compatible enhanced firmware.
- Validated the Universal build on X4 and the Full build on Picco during device testing. Native functions require supported Dessen firmware; Full on Razor-Crest requires the updated permission parser. Server statistics availability depends on the selected service.

## 0.1.16

- Connect to a CrossPoint-compatible statistics server using the KOSync account already configured in compatible firmware, or use the existing Techy-Notes pairing flow.
- Use the configured account without exposing credentials to the app. Show server identity, compact refresh age, and account-specific cached statistics.
- Display provider-specific metrics: Last 7 Days, Active Days, Finished, Best Streak and Read Today for the KOSync provider; retain Techy-Notes statistics and uploads.
- Organize Settings into Connection, Sync Actions and Preferences. Improve narrow-screen dialog spacing, touch targets, physical navigation and refresh-error recovery.
- Correct physical calendar navigation at the current-month boundary. Preserve local history and existing pairing.
- Use the tested 90 KiB Dessen app. The KOSync option requires compatible updated firmware; the existing pairing option remains available. Plugin Hub compatibility requirements are unchanged.

## 0.1.15

- Shorten the last refresh status to compact minute, hour and day labels; avoid truncation on Settings.

- Fix calendar swipe direction: swipe left for the next month and right for the previous month.
- Swiping left again at the current month opens All Books. Future months remain unavailable; physical keys and other page gestures are unchanged.

## 0.1.14

- Require native reading statistics and dashboard v2 capabilities for Plugin Hub discovery; current Razor-Crest is the intended host while upstream Dessen integrations are pending.
- Shorten the Plugin Hub description to Reading stats & sync (Dessen App).

- Add detailed book actions, local hide/temporary removal and restore without deleting books or history.
- Add the expanded calendar and cached book details; use generic framebuffer capture and rename for the selected sleep page, preserving and restoring the original custom wallpaper.

- Update the full dual-mode plugin with the compact 83 KiB Dessen application, preserving SD fallback, pairing credentials, Home shortcut, catalog and sleep integration.
- Support physical reader identity, native JSONL statistics and resumable cumulative history uploads on compatible firmware.
- Open Server Statistics after successful pairing, completed history upload and refresh, or explicit refresh; retain the current page on failure or cancellation.
- Reserve declarative session and sleep events for fallback mode on firmware supporting the fallback-event guard.
- Reduce guest memory and reuse shelf and network buffers; preserve local history and exact upload checkpoints.

## 0.1.13

- Bundle the SD dashboard and the Dessen app in one Reading Statistics plugin. Compatible firmware gives the Dessen app priority, while standard CrossPoint retains the basic pairing, catalog, and session sync.
- Keep the persistent Techy-Notes pairing file shared across both modes. The Dessen app can disconnect offline and preserves local reading history.
- Add opt-in Stats on Sleep on compatible Razor-Crest firmware. The plugin captures its statistics page and stores the image separately from the user's root wallpaper.

## 0.1.12 (production server endpoint hotfix)

- Correct device-code pairing, token polling, catalog browsing, and `reader.session` event uploads to use `sync.techy-notes.com` instead of the beta server.
- Keep the seven-page Razor-Crest dashboard and stock CrossPoint dual-mode behavior unchanged.
- Keep the persistent pairing-token path unchanged. Readers paired only to beta may need to pair again on production; existing reading statistics are unaffected.


## 0.1.11 (unified Reading Statistics)

- Combine optional Techy-Notes device pairing, statistics browsing, and reader-session upload with the existing Reading Statistics plugin for both stock CrossPoint and Razor-Crest.
- Add a seventh Server Sync page on capable Razor-Crest firmware without affecting the six offline statistics pages.
- Persist the server pairing token outside the installable plugin folder so reinstalling Reading Statistics does not lose the connection.
- Retire the standalone sync collector distribution and its packaging/test tooling; preserve existing pairings through documented migration.

## 0.1.10 (release)

- Require `ui.dashboard.v2` for Reading Statistics catalog discovery so firmware with only the older dashboard renderer is not offered the newer widgets.
- Keep native statistics storage and the `reading-stats.v1` dashboard source unchanged. Existing installed plugins are not removed by catalog filtering.

## 0.1.9 (release)

- Redesign Overall Statistics with compact Sessions and Page Turns cards, separated snapshot metrics, and a new Time of Day chart instead of duplicate Reading Time and Active Days cards.
- Show a book-specific Time of Day profile on Current Book and a recent-seven-day profile on Your Week; timing data accumulates from new, clock-trusted sessions in compatible firmware, without fabricating historical hours.
- Replace the four-week activity grid with a numbered, Monday-first monthly Reading Calendar and Best Day, Daily Average, and Reading Consistency insights.
- Use the active page title in the firmware header, consistent built-in Noto Sans dashboard typography, responsive metric labels, and improved compact-card spacing on X3 and Picco.
- Requires updated compatible firmware for the new native dashboard widgets; existing stored reading records remain intact.

## 0.1.8 (release)

- Replace the Overall Statistics current-book hero with a Reading Snapshot showing this month's reading time, current streak, active days this month, and book count.
- Keep lifetime totals and the seven-day chart below the snapshot; use the compact "Books" label on all supported screens.
- Current Book falls back to the most recently opened book when no reader is active.
- Preserve stored history and import behavior; the new snapshot is rendered by updated compatible firmware.

## 0.1.7 (release)

- Register an optional **Reading Statistics** Home shortcut using the firmware's `home.shortcuts.v1` primitive; it opens the existing native dashboard directly.
- Manage the shortcut from **Settings > Display > Home Menu Buttons** on supported firmware, including enabling it after freeing a Home slot and reordering Home buttons.
- Keep existing six-page statistics, sleep-screen support, and stored reading history unchanged. Firmware without the optional Home shortcut capability can still use the plugin through **Home > Plugins** when its required dashboard capabilities are present.
- Verified the Home shortcut on XTEink X3 hardware and passed package contract tests.

## 0.1.6 (release)

- Publish the completed V1 Reading Statistics dashboard with current-book covers, progress bars, All Books, optional history removal and CrossInk/vCodex import.
- Support the capability-gated Reading Statistics sleep-screen source in compatible firmware, including scheduled deep-sleep refresh.
- Preserve existing native reading records; no external service required.

## 0.1.5 (X3/X4Pro test)

- Restored centered page titles beneath the persistent Reading Statistics header, without page counters.
- Renamed the global/lifetime totals page to "Overall Statistics"; retained "Current Book" for per-book totals.
- Removed redundant "Currently Reading" and "Book Summary" labels inside the hero cards.
- Both book heroes use an identical 195-pixel target height with a larger cover and aligned metadata; metric/chart rows share the remaining space.
- Firmware registers the installed plugin as "Reading Statistics" in Custom Wallpaper Collection, rendering a fresh Overall Statistics page at normal sleep entry and at each configured Custom timed wake before returning to deep sleep. This is firmware functionality, requiring no additional plugin payload or network service. The noninteractive
  sleep frame omits its navigation header and button hints, using the extra
  display space for the statistics page.

## 0.1.4 (X3 test)

- Book hero uses an actual cover on the left, with title, author, and series aligned in one right column.
- Raised the percentage label to visually align it with the progress bar.
- Media lookup can use a uniquely matched Home/Recent Books record when older imported history has a different path, recovering cover, author, and completion percentage.
- All Books: hold Select (or long-press a row on touch) to confirm removal of that book's statistics BIN/index entry; original EPUB and lifetime totals are untouched.
- Preserved 0.1.3's in-page All Books list and single experimental V1 dashboard contract.

## 0.1.3 (pre-release test)

- New hero-card and icon-backed statistics layout, with rounded and chamfered borders.
- Seven sharp 80x80 binary PBM icons shipped as runtime assets (809 bytes each).
- Current-book hero reserves full-width lines for the series name and index.
- Uses one pre-release `ui.dashboard.v1` contract; no V2 capability or compatibility shim.
- Fixed hero-card footer crowding, with optional value hiding on the overview.
- Centered card headings and dramatically enlarged icon rendering; icon sources
  remain compact and reusable across devices.
- Moved Current Book to page 2, directly after Your Reading.
- Activity Calendar now starts weeks on Monday and aligns the four-week grid
  with actual weekdays; metric icons keep a consistent size across pages.
- All Books is now a direct cover-thumbnail list with reading time and real completion percentages.
- Both book hero cards show a progress bar and percentage. Removed the redundant page titles.
- Firmware retains covers and last-known percentages even after book deletion; generic cover fallback.
- Import workflow and native statistics snapshots remain unchanged.

## 0.1.1

- Shorter, consistent metric labels, including truthful `Page Turns` and `Avg. / Turn` terminology.
- Current Book metric labels no longer repeat `Book`.
- Works with the updated native dashboard host's centered cards, wrapped metadata, compact charts and book navigation.
- No changes to statistics storage or CrossInk/vCodex import format.

## 0.1.0

- Six-page, capability-gated, offline Reading Statistics dashboard.
- Global and per-book reading metrics, weekly graph and activity calendar.
- Book list, per-book details and touch navigation.
- CrossInk and vCodex import preview and two-step confirmation through Razor-Crest's native BIN import engine.
- Separate repository layout for Plugin Hub-compatible packaging and future release.
