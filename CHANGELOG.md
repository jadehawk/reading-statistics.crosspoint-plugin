# Changelog

## 0.1.17

- r16: require re-pairing after HTTP 401 from Techy-Notes refresh, history upload or Web PIN requests. Preserve local reading history and upload checkpoints; do not invalidate pairing for other network or server failures. Retain the 98 KiB guest allocation and existing firmware/server requirements.

- r15: batch history upload and calendar refresh, native Wi-Fi selection on pairing, additive CrossInk 2.0 and vCodex history import, explicit new-history and hardware-transfer confirmations, and hardware-bound local pairing. Preserve original history IDs and avoid duplicate server totals. Requires matching firmware and server 0.1.5 for transfer.
- r15 uses a 98 KiB guest allocation. Picco hardware transfer and subsequent upload verified; X3/X4 allocation remains pending. No release published yet.

- Improve physical-button focus with shaded Settings buttons and selected book rows, and replace missing Dessen book covers with a lightweight stack-of-books illustration.
- Improve the stock Dessen fallback with adaptive typography, per-book logged reading time, last recorded progress, and unknown indicators for unavailable time-of-day data. Plugin Hub requirements remain unchanged.

- Reduce the Dessen guest allocation from 90 KiB to 86 KiB by sharing compiled helpers, using exact RV32IM-friendly arithmetic, and compacting confirmation and active network operation states, and sharing statistics cache operations, and reducing temporary dashboard labels and footer buffers. Preserve permissions and functionality.
- Display Wi-Fi and synchronization progress during history upload and server refresh, with an extended waiting message on physical-button readers and a connected checkmark on currently supported touch readers.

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
