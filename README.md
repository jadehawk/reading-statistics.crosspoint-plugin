# Reading Statistics - CrossPoint Plugin

One plugin identity with a universal package and an optional PSRAM-specific full native build for CrossPoint-compatible firmware.
The WebUI is available in both variants: open File Transfer and choose the plugin
on the Plugins page. Dessen hosts also run app.bin on the reader. Updated
Razor-Crest supports the enhanced native server integration.

See [device instructions](reading-statistics.crosspoint-plugin/README.md)
for the full feature set and limitations. Browser credentials are entered
manually, used only for either supported HTTPS service and retained only in the open page by default. Opt-in remembered login saves a reusable MD5 key on the SD card; it is not encrypted and should only be used on trusted readers. The WebUI is read-only with respect to reading history.

## Install and test

Copy every manifest-declared file to
`/.crosspoint/plugins/reading-statistics/`. Plugin Hub compatibility uses
the CrossPoint family and plugin API 1, without Razor-Crest-specific
capability requirements. The descriptor retains native local dashboard
metadata for Razor-Crest home shortcuts, but has no server catalog or events.

Run:

    python -m unittest discover -s tests
    node --test tests/test_web.cjs
    python tools/package.py

## Hardware-aware package variants

The direct-child payload is the universal 101 KiB build, tested on X4 with clean
Dessen and enhanced firmware. The optional full 448 KiB payload lives in
variants/full/reading-statistics.crosspoint-plugin/. Both contain the same WebUI;
Full bundles Metalio Plus bitmap fonts and their license; Universal uses tiny placeholders at the same paths to meet the Hub variant contract. The full build adds the native overlay editor,
checkpoint replay and persistent book-cache optimizations; the universal build
retains the older native history parser. Dessen is not yet released.

Plugin Hub's normal catalog entry installs the universal package on older
clients. Clients implementing package selection can choose the full variant when
at least 2 MiB of PSRAM is reported. The full build must not be installed on X3
or X4. No duplicate plugin ID or data migration is needed.

Use the [Plugin Hub packaging guide](https://github.com/crosspoint-reader/crosspoint-plugin-hub/blob/main/docs/PLUGIN_PACKAGE_VARIANTS.md)
to validate the tagged payloads. The release workflow packages both Hub ZIPs
and SD-root ZIPs for manual installation. Device validation of automatic
selection is still required before publishing.

Persistent namespaced wallpaper recovery and a WebUI overlay notice are included in Universal. Full on Razor-Crest requires the firmware permission-rule coalescing fix.

Overlay ownership: both editors use /rs-overlay-owner.png outside the removable plugin folder, with /rs-overlay-pending.png to preserve ownership across interrupted writes. A matching old web-overlay.png copy is accepted during migration. Unknown overlays remain protected. Universal keeps its exact r32 101 KiB native binary; Full remains 448 KiB. Update files over the installed plugin, not by uninstalling first.
