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
The universal build uses the stack-tested r32 native application (101 KiB). Configure transparent overlays in the WebUI. Existing native full-screen settings remain separate.

Install every file listed in manifest.json under
/.crosspoint/plugins/reading-statistics/ (or the supported /plugins root).
Do not delete your reading history or native pairing credentials when
updating.

WebUI can also save a server metrics snapshot for the full native variant. The 101 KiB guest in this package does not have the native overlay editor.

WebUI overlays support Top, Middle and Bottom with 40 px top and 64 px bottom clearance. The 101 KiB guest uses shared adaptive native navigation and does not include the native overlay or calendar cache changes.

The WebUI now preserves validated historical checkpoint titles and progress. The 101 KiB guest retains the older native history parser; native/WebUI historical parity and native overlay editing require the full variant.

The 0.1.26 consolidated Books list and server snapshot are Full-only. The Universal native application is unchanged.

Distribution: both variants share plugin ID and version 0.1.26. Existing installers use the 101 KiB universal package. Variant-aware installers can choose the 448 KiB full package when at least 2 MiB of PSRAM is reported. Native functionality still depends on firmware support; Dessen is under development. Preserve existing settings and history when changing builds.

Full-screen sleep images (r31): Reading Statistics saves the original wallpaper as /rs-sleep-backup.bmp, and its persistent ownership record as /rs-sleep-owner. These files survive plugin removal. Verified legacy backups are migrated; unidentified backups and manually changed wallpapers are preserved. Off stops further captures and restores only a verified original wallpaper. Transparent overlays are separate. Update over the existing installation; do not uninstall first.

The r32 Universal guest requests 101 KiB after compacting ownership recovery and removing its guest-side cached thumbnail decoder. Configure transparent overlays in Reading Statistics in the WebUI. The native sleep screen picker contains a non-selectable notice.

r32 Universal: native book covers are still used when supplied by the firmware. When a native cover is unavailable, use the stack-of-books illustration rather than decode cached thumbnails. Full retains the advanced cached thumbnail decoder. Sleep wallpaper recovery and the WebUI overlay notice remain available. The 101 KiB allocation passes the host stack guard; the Universal build has been device-tested.

Overlay ownership: both editors use /rs-overlay-owner.png outside the removable plugin folder, with /rs-overlay-pending.png to preserve ownership across interrupted writes. A matching old web-overlay.png copy is accepted during migration. Unknown overlays remain protected. Universal keeps its exact r32 101 KiB native binary; Full remains 132 KiB. Update files over the installed plugin, not by uninstalling first.

Yearly book targets can be configured without server access. Progress is displayed only for a valid annual completion count from the selected server. On Full, Techy-Notes PIN pairing requires the updated paired overview endpoint for annual progress.

On the Full variant, a successful native server refresh or Upload & Refresh automatically regenerates an existing owned sleep overlay, respecting its selected statistics source, goals and appearance. Disabled, foreign and failed-sync overlays are left unchanged. Universal continues to configure overlays through the WebUI.
