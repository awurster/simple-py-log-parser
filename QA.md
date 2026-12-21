# Prototype QA — 2026-12-21

Ten Node unit tests and syntax checks for the app/worker passed. Browser smoke test harness attempted but Chromium binary was unavailable in the execution environment. Responsive interaction, actual downloads, CSP/worker behavior, network isolation and performance are unverified until run in a real browser. This is not a release candidate.

No deployment performed. Use synthetic data only. Review actual browser behavior before merge or public demo.

Native Okta CSV and nested JSON adapter: 14 total Node tests passed, including service actor retention, IP chain separation, detail field matching, and chronological sorting. Browser behavior, export completeness, provider metadata UX and large-file QA remain pending.

## v0.2.0 candidate

19 Node tests passed (including 5 new checks for source tagging, export/reimport, deterministic 30-day dataset, cross-source filtering and bounded UTC buckets). Syntax checks passed for app, worker and theme adapter. No real data used. Browser interaction, responsive layout, exports and runtime network/CSP verification remain pending (local Chromium binary unavailable). No production deployment of v0.2 performed.

## v0.2.1 cache compatibility

v0.2 browser preview smoke tests passed (sample, date/source/search filters, clear-data, theme persistence, homepage and existing project routes). Production initially served new markup with older cached app.js; v0.2.1 versions all HTML asset references, imports and worker URLs together. Browser import/export UI, mobile and comprehensive network QA remain pending.
