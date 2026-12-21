# LogLab — browser-local audit log investigation (prototype)

A revival of simple-py-log-parser, built as an independent static web app using Secure UX principles. No dependencies, accounts, remote inference, uploads or build step.

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000. Load the synthetic [30-day investigation scenario](SAMPLE.md) or import JSON arrays, JSONL/NDJSON, generic CSV, or native Okta System Log flattened CSV. Search, filter by actor, source, outcome or UTC date bucket, inspect source shares and the timeline, page through rows and export matching results. CSV can be manually imported into Sheets with approval. Print/PDF prints the current page, including visible identities/IPs; CSV/JSON exclude actor and IP by default. Event text can still contain sensitive data.

## Boundaries
- One file, up to 20 MB or 100,000 rows; parsing in a worker; no persisted data, only theme preference. Cancel using Clear data. Filters run in memory; actor/outcome menus capped at 500 values; search covers all normalized data.
- Normalized fields: time (UTC ISO; ambiguous/unzoned values remain blank), actor, event, outcome, IP, source and optional target. Source is inferred only for supported Okta shapes or explicitly labeled using the source/provider field; recognized aliases map to Okta, Google Workspace, GitHub or GCP. Other explicit labels map to Other; unlabeled events map to Unknown. Other providers are normalized generic imports, not native adapters. Source percentages are calculated against matching events, not verified provider coverage. The date histogram retains the imported date range, and does not imply days with no matching events have complete coverage. Okta nested JSON and flattened CSV also show reported actor type/ID, target, device, browser, OS, geographic fields, event ID and reported IP chain in expandable row details. Rows sort chronologically; missing/ambiguous times sort last. Exports contain the core fields and source, not target or expanded provider metadata. IP chain is not proof of origin or location. Unknown fields not kept. Not an enterprise SIEM, forensic evidence store, or full schema translator. No live integrations.
- Treat logs as untrusted; do not enter real employer or sensitive data into any shared preview. Local device memory is not encrypted by the app. Browser extensions and operating system may access local data. Exported copies are user responsibility.
- Portable JSON export schemaVersion 1, projectType loglab, payload.events array; supported re-import. CSV formula-prefix protection, plain text-only cells.
- Existing repo GPL licence retained. v0.2.1 prototype; deployment remains independent from repository development. The public prototype is at https://awurster.com/log-lab/. Version query strings on app assets prevent mixed-version browser caches; update all references together for future releases.

## Tests
`node --test tests.mjs`

Next: native GitHub/GWS/GCP adapters, multi-file import, improved parser/schema coverage, performance profiling, accessibility and platform smoke testing, support additional explicitly zoned timestamp formats.

See [provider roadmap](ROADMAP.md) for the next implementation milestones and investigation-oriented UX.
