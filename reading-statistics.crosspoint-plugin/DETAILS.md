# Reading Statistics

**Reading Statistics (Dessen App)** for current Razor-Crest firmware, with optional Techy-Notes sync or configured KOSync account access and a native SD dashboard fallback.

Explore global and individual-book reading time, counted sessions, qualified page turns, time-of-day patterns, a seven-day chart, and a numbered monthly Reading Calendar with Best Day, Daily Average, and Reading Consistency insights.

The sixth page can preview and import existing CrossInk and vCodex reading history into the native JSONL reading history. Import requires a second confirmation, preserves source files, and uses durable receipts to prevent duplicate imports.

**Compatibility:** Plugin Hub requires `stats.native.v1` and `ui.dashboard.v2`. Stock CrossPoint is excluded from discovery starting with v0.1.14 until the necessary upstream support is available. No KOSync configuration or Techy-Notes account is required. Local statistics remain offline. A durable pairing credential outside the installed plugin folder survives uninstall/reinstall. Server sync is opt-in and targets the production Techy-Notes server. Dessen mode on updated Razor-Crest supports batched cumulative history upload and refresh, with declarative event synchronization reserved for fallback mode.

On compatible updated firmware, use the existing KOSync account for read-only CrossPoint-compatible server statistics, or choose Techy-Notes pairing for full sync. Settings groups connection, actions and preferences. The KOSync option never exposes account credentials to the app.

The r16 app supports native Wi-Fi selection during pairing, separate-history confirmation, and explicit history transfer after re-pairing a replacement reader. Previously uploaded reading time is retained without duplication. Reading progress still uses the separate KOSync flow. Requires matching firmware and Techy-Notes server 0.1.5 for transfer. The guest allocation is 98 KiB. r16 adds explicit re-pair recovery for HTTP 401 from Techy-Notes refresh, history upload and Web PIN requests, preserving local history and upload checkpoints. Other network and server failures do not invalidate pairing. No additional firmware or server changes are required for r16.
