# LogLab — browser-local audit log investigation (prototype)

A revival of simple-py-log-parser, built as an independent static web app using the Secure UX v0.1 principles. No dependencies, accounts, remote inference, uploads or build step.

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000. Load the synthetic sample or import JSON arrays, JSONL/NDJSON, generic CSV, or native Okta System Log flattened CSV. Search, filter, inspect the timeline, page through rows and export matching results. CSV can be manually imported into Sheets with approval. Print/PDF prints the current page, including visible identities/IPs; CSV/JSON exclude actor and IP by default. Event text can still contain sensitive data.

## Boundaries
- One file, up to 20 MB or 100,000 rows; parsing in a worker; no persisted data, only theme preference. Cancel using Clear data. Filters run in memory; actor/outcome menus capped at 500 values; search covers all normalized data.
- Normalized fields: time (UTC ISO; ambiguous/unzoned values remain blank), actor, event, outcome, IP. Okta nested JSON and flattened CSV also show reported actor type/ID, target, device, browser, OS, geographic fields, event ID and reported IP chain in expandable row details. Rows sort chronologically; missing/ambiguous times sort last. Exports currently contain only the original core fields, not expanded provider metadata. IP chain is not proof of origin or location. Unknown fields not kept. Not an enterprise SIEM, forensic evidence store, or full schema translator. No live integrations.
- Treat logs as untrusted; do not enter real employer or sensitive data into any shared preview. Local device memory is not encrypted by the app. Browser extensions and operating system may access local data. Exported copies are user responsibility.
- Portable JSON export schemaVersion 1, projectType loglab, payload.events array; supported re-import. CSV formula-prefix protection, plain text-only cells.
- Existing repo GPL licence retained. No public deployment or release yet.

## Tests
`node --test tests.mjs`

Next: improve parser/schema coverage, performance profiling, accessibility and platform smoke testing, support additional explicitly zoned timestamp formats.

See [provider roadmap](ROADMAP.md) for the next implementation milestones and investigation-oriented UX.
