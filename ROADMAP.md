# LogLab — investigation roadmap

Maturity: prototype. Purpose: help an authorized investigator reconstruct an activity timeline across identity, productivity, cloud infrastructure and source-control logs without a SIEM. Absence of logged activity does not prove absence of activity; source coverage, retention, export scope, clock precision and access vary.

## P0: Okta first

- Native System Log flattened CSV and JSON/JSONL support; preserve actor types including non-human actors, app/target, device, OS, observed client IP and separately reported IP chain. Do not equate reported IP/geolocation with a person or treat first IP as authoritative. Keep missing timestamps visibly unclassified.
- Reference [System Log API](https://developer.okta.com/docs/api/openapi/okta-management/management/tags/systemlog) and [event types](https://developer.okta.com/docs/reference/api/event-types/).
- Next UX milestone: daily actor activity calendar (neutral count scale, unknown coverage distinct from zero), selectable/resizable time histogram, event counts by category, expandable device/network summary with reported first/last seen, identity filtering and date range. Allow keyboard navigation; no work-presence or employee scoring.
- Mark server-like user agents as heuristics only, never discard those events. User selects actual network or device evidence; label uncertainty. Optional offline user-supplied CIDR/ASN mappings; no outbound IP enrichment by default.
- Source-specific fixtures must be synthetic. Verify full timezone normalization, unknown/malformed records, counts, accessible interactions and redacted exports.

## v0.2 candidate

- Deterministic [30-day investigation sample](SAMPLE.md), source tagging/filtering and matched-event source distribution, selectable UTC date buckets, and theme/provenance components. Native provider coverage beyond Okta remains planned.

## Native provider adapters (planned, not implemented)

1. Google Workspace Admin SDK Reports Activity: flatten each events[] member while retaining a shared parent ID and source timestamp; map actor email/profile ID, application, event name, resources, observed IP and explicitly supplied status. Test Login, Drive, Admin and Token event families. [Schema](https://developers.google.com/workspace/admin/reports/reference/rest/v1/activities/list).
2. Google Cloud Audit Logs: support LogEntry JSON and JSONL; map timestamp, insertId, logName, protoPayload.authenticationInfo principal, methodName, resourceName, requestMetadata callerIp, status and resource. Handle absent/redacted identities, Data Access scope. [Audit logs overview](https://cloud.google.com/logging/docs/audit).
3. GitHub organization/enterprise Audit Log export: JSON/CSV; map explicit epoch milliseconds, document ID, actor ID/login, action, repo/org and IP if exported. No implication every Git operation is logged. [Audit log API](https://docs.github.com/en/enterprise-cloud@latest/rest/enterprise-admin/audit-log), [event catalog](https://docs.github.com/en/enterprise-cloud@latest/admin/monitoring-activity-in-your-enterprise/reviewing-audit-logs-for-your-enterprise/audit-log-events-for-your-enterprise).
4. Consider Microsoft Entra ID and AWS CloudTrail after initial four adapters; maintain generic import.

## Unified timeline

Multi-file import with source/filename provenance, exact provider event identifiers, stable chronological sorting, duplicate detection only with confirmed keys, explicit timezone/coverage, source lanes, event taxonomy, manual identity alias mapping (no guessed identity joins), filters and click-through details. Distinguish evidence and investigator annotations. Track ingest/parsed/rejected counts, date range and gaps, including partial exports; no false completeness assurance.

Export filtered timeline with explicit field selection, source provenance and redaction review. JSON case bundle with schema version; CSV formula-safety; PDF/print snapshot with scope and limits. Sheets via manual approved CSV import. Keep all data local; explicit consent for optional future external services. Do not commit any real investigator data, caches, identities, IPs, configurations, prior case reports or internal network labels.
