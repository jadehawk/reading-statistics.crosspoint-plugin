# Reading Statistics

A universal plugin with a compact responsive WebUI dashboard and an optional
on-device Dessen application. Works with CrossPoint's existing browser plugin
API; no account is needed for local history. Expand the plugin card to browse
Overview, Books, Sleep and Server. Server statistics can be read from
CrossPoint Sync or Techy-Notes Sync using explicitly entered sync credentials.
Optional remembered login saves a reusable authentication key on the SD card; it is not encrypted and must be treated as a password. Browser uploads remain disabled pending safe duplicate-session reconciliation.

Sleep overlays are generated on demand in the browser and saved as a
transparent PNG. Choose local or combined statistics, a daily goal, position
and independent paper borders and small monochrome decorators, including airplanes. Refresh manually to update the overlay.
A compatible transparent sleep mode is required. The plugin does not replace
the underlying wallpaper or another plugin's overlay.

Dessen: clean hosts provide local native statistics. Updated Razor-Crest
hosts provide enhanced native history, pairing, upload and sync. The native
application includes an experimental single-page native overlay editor (448 KiB allocation). Open the dedicated sixth Sleep Overlay page on clean Dessen or from the Sleep Screen picker on Razor-Crest. Native server metrics use the last refreshed account snapshot; yearly goals require a valid current-year configured KOSync overview. The full variant has been tested on Picco with clean Dessen; other PSRAM devices require hardware validation.

Clean Dessen main statistics remain local. Connect and refresh the server in File Transfer > WebUI > Reading Statistics > Server to save a dated, credential-free overlay snapshot. The native editor reads only that snapshot. Disconnect or Clear saved server statistics removes it. Refresh in WebUI for current server totals.

Sleep overlays support Top, Middle, and Bottom with at least 40 px of clear space at the top and 64 px at the bottom for the charging strip. Native goal rows open an adjustment dialog with explicit plus/minus, Apply and Cancel; side buttons adjust the value. The clean Dessen calendar reuses the 371 days aggregated at startup instead of rereading history on each month change.

The stock history provider maintains checksummed book-cache blocks during startup. An unchanged history reuses the cache; missing, corrupt or changed data triggers a rebuild. Calendar and Books navigation do not reread session history. Save & Refresh Overlay displays a processing message before working. The stock history parser validates historical replacement baselines and additive import checkpoints before applying their totals and book metadata. Replaced raw session prefixes are not counted again. The cache is automatically rebuilt when its format or history fingerprint changes. Temporary navigation tracing has been removed from the guest.

Metalio Plus (684 × 1216): the Full application loads its packaged Noto Sans 16/17/18/21/27 pt SemiBold and ExtraBold bitmap fonts automatically. Other panels retain the firmware fonts. Unsupported characters and missing or invalid assets use the firmware renderer. The Dessen guest reserves 448 KiB at launch on Full devices; only the Metalio Plus reads the font data.

Full on paired Techy-Notes accounts: the updated server provides consolidated per-book snapshots on refresh. Continue Reading displays synced progress; Current Book displays combined reading time, sessions, active days, average session and time-of-day. Books combines started and finished titles across paired readers after Upload & Refresh. Books uses the authoritative synced server library, grouping linked hashes into a single logical book and sorting by last reading activity. Unmatched local records are not appended to a valid server snapshot. Select a server-only book to view Reading Stats directly with an SD-cached server cover when available. Local titles retain their existing actions. The Full cache supports up to 2,560 lookup records including aliases. Server-generated dithered thumbnails use canonical IDs, are saved on SD, and are reused offline. Missing or failed downloads fall back to local covers or placeholders. Snapshots are account-scoped, cached on SD and available offline. Unuploaded reading is not added a second time; refresh to include the latest sessions. Missing or invalid snapshots fall back to local statistics. This requires the updated paired server API, not a firmware update. Universal retains the existing local book views.

Distribution: both variants share plugin ID and version 0.1.26. Existing installers use the 101 KiB universal package. Variant-aware installers can choose the 448 KiB full package when at least 2 MiB of PSRAM is reported. Native functionality still depends on firmware support; Dessen is under development. Preserve existing settings and history when changing builds.

Full-screen sleep images (r31): Reading Statistics saves the original wallpaper as /rs-sleep-backup.bmp, and its persistent ownership record as /rs-sleep-owner. These files survive plugin removal. Verified legacy backups are migrated; unidentified backups and manually changed wallpapers are preserved. Off stops further captures and restores only a verified original wallpaper. Transparent overlays are separate. Update over the existing installation; do not uninstall first.

On Razor-Crest, Full requires the updated Dessen permission parser (identical path grants are coalesced). Use Universal on non-PSRAM firmware. The Full build has been device-tested on Picco.

Overlay ownership: both editors use /rs-overlay-owner.png outside the removable plugin folder, with /rs-overlay-pending.png to preserve ownership across interrupted writes. A matching old web-overlay.png copy is accepted during migration. Unknown overlays remain protected. Universal keeps its exact r32 101 KiB native binary; Full remains 448 KiB. Update files over the installed plugin, not by uninstalling first.

On touch devices, the native overlay editor uses extra spacing and a reserved status area instead of resolution/back hints. The Sleep Screen picker separates the Sleep Overlay configuration action from full-screen choices.

On the Full variant, a successful native server refresh or Upload & Refresh automatically regenerates an existing owned sleep overlay, respecting its selected statistics source, goals and appearance. Disabled, foreign and failed-sync overlays are left unchanged. Universal continues to configure overlays through the WebUI.
