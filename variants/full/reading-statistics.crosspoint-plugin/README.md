# Reading Statistics

On readers without Dessen, open File Transfer, connect to the address shown
on the reader from your phone or computer, and select Reading Statistics
on the WebUI Plugins page. Expand the compact panel.

With Dessen enabled, launch Reading Statistics on the reader for the native
dashboard, or use the same WebUI. On supported Razor-Crest firmware the
native application also supports pairing, imported history and server sync.

Local statistics require no account. Overview shows tracked reading time,
activity, calendar and time of day. Books shows recorded reading history.
The WebUI does not modify the device reading log.

Server: select CrossPoint Sync or Techy-Notes Sync, then enter your sync
username and password. Combined statistics are fetched from that service.
By default credentials are held in the open browser page only. Optional Remember login on this reader saves a reusable MD5 authentication key in web-sync-login.json on the SD card, not the original password. Anyone with access to this file could access your sync account. Only enable this on a trusted device. Disconnect removes the saved login. Native sync and browser
server settings are independent. Browser history upload is not yet enabled;
use native sync. Server totals and available book counters depend on the
service and the history already uploaded.

Sleep: select Device or All devices (after connecting a server), choose
metrics, daily goal, top/bottom position, and a border (Plain, Ripped paper,
Receipt) with a separate decorator (None, Tiny books, Flowers, Cats, Dogs,
Birds, Airplanes).
Tap the preview to enlarge. Save preferences, then select Refresh Sleep
Overlay whenever you want the displayed statistics updated. The reader display is automatically selected when recognized, with manual
radio selection and Other (480 x 800) as a fallback. A compatible
transparent sleep mode is required, e.g. Cover + Transparent. The PNG
overlay is separate from the wallpaper. Existing overlays from other
sources are not overwritten; remove our overlay using the provided button.
Razor-Crest's existing full-screen statistics options remain separate from the transparent overlay. The native overlay editor shares web-settings.json and persistent overlay ownership with the WebUI. Yearly goal is shown when the server reports annual completions. Native overlay updates are manual. On clean Dessen, navigate to the sixth page, Sleep Overlay. Touch controls edit the settings directly; on buttons-only readers, Confirm enters edit mode and Back leaves edit mode. On Razor-Crest, select Settings > Sleep Screen > Configure Sleep Overlay. Enable the overlay, configure the stats, and select Save & Refresh Overlay. Native server metrics use the cached account snapshot; unavailable values are not invented. The full variant uses 448 KiB of native application memory; it requires a PSRAM-equipped device. Install the universal package on non-PSRAM devices.

Install every file listed in manifest.json under
/.crosspoint/plugins/reading-statistics/ (or the supported /plugins root).
Do not delete your reading history or native pairing credentials when
updating.

The firmware Display setting determines which image is shown. Cover + Transparent uses the transparent PNG overlay; Custom uses the full-screen sleep image. The plugin does not switch display modes. Server setup for clean Dessen: File Transfer > WebUI > Reading Statistics > Server. Refresh there to save a dated overlay-only snapshot; no native server login is needed. Disconnect clears the snapshot.

Sleep overlays support Top, Middle, and Bottom with at least 40 px of clear space at the top and 64 px at the bottom for the charging strip. Native goal rows open an adjustment dialog with explicit plus/minus, Apply and Cancel; side buttons adjust the value. The clean Dessen calendar reuses the 371 days aggregated at startup instead of rereading history on each month change.

The stock history provider maintains checksummed book-cache blocks during startup. An unchanged history reuses the cache; missing, corrupt or changed data triggers a rebuild. Calendar and Books navigation do not reread session history. Save & Refresh Overlay displays a processing message before working. The stock history parser validates historical replacement baselines and additive import checkpoints before applying their totals and book metadata. Replaced raw session prefixes are not counted again. The cache is automatically rebuilt when its format or history fingerprint changes. Temporary navigation tracing has been removed from the guest.

Full on paired Techy-Notes accounts: the updated server provides consolidated per-book snapshots on refresh. Continue Reading displays synced progress; Current Book displays combined reading time, sessions, active days, average session and time-of-day. Books combines started and finished titles across paired readers after Upload & Refresh. Books uses the authoritative synced server library, grouping linked hashes into a single logical book and sorting by last reading activity. Unmatched local records are not appended to a valid server snapshot. Select a server-only book to view Reading Stats directly with an SD-cached server cover when available. Local titles retain their existing actions. The Full cache supports up to 2,560 lookup records including aliases. Server-generated dithered thumbnails use canonical IDs, are saved on SD, and are reused offline. Missing or failed downloads fall back to local covers or placeholders. Snapshots are account-scoped, cached on SD and available offline. Unuploaded reading is not added a second time; refresh to include the latest sessions. Missing or invalid snapshots fall back to local statistics. This requires the updated paired server API, not a firmware update. Universal retains the existing local book views.

Distribution: both variants share plugin ID and version 0.1.26. Existing installers use the 101 KiB universal package. Variant-aware installers can choose the 448 KiB full package when at least 2 MiB of PSRAM is reported. Native functionality still depends on firmware support; Dessen is under development. Preserve existing settings and history when changing builds.

Full-screen sleep images (r31): Reading Statistics saves the original wallpaper as /rs-sleep-backup.bmp, and its persistent ownership record as /rs-sleep-owner. These files survive plugin removal. Verified legacy backups are migrated; unidentified backups and manually changed wallpapers are preserved. Off stops further captures and restores only a verified original wallpaper. Transparent overlays are separate. Update over the existing installation; do not uninstall first.

On Razor-Crest, Full requires the updated Dessen permission parser (identical path grants are coalesced). Use Universal on non-PSRAM firmware. The Full build has been device-tested on Picco.

Overlay ownership: both editors use /rs-overlay-owner.png outside the removable plugin folder, with /rs-overlay-pending.png to preserve ownership across interrupted writes. A matching old web-overlay.png copy is accepted during migration. Unknown overlays remain protected. Universal keeps its exact r32 101 KiB native binary; Full remains 448 KiB. Update files over the installed plugin, not by uninstalling first.

On touch devices, the native overlay editor uses extra spacing and a reserved status area instead of resolution/back hints. The Sleep Screen picker separates the Sleep Overlay configuration action from full-screen choices.

Yearly book targets can be configured without server access. Progress is displayed only for a valid annual completion count from the selected server. On Full, Techy-Notes PIN pairing requires the updated paired overview endpoint for annual progress.

On the Full variant, a successful native server refresh or Upload & Refresh automatically regenerates an existing owned sleep overlay, respecting its selected statistics source, goals and appearance. Disabled, foreign and failed-sync overlays are left unchanged. Universal continues to configure overlays through the WebUI.
