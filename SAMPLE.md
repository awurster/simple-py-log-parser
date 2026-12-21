# The unfamiliar session — fictional investigation

A reproducible, browser-generated 30-day dataset (April 1–30, 2026) for a fictional small software company. All identities use a reserved example domain; all IPs are documentation addresses. No actual company, user, repository, environment or incident is represented. Event labels are illustrative normalized records, not verbatim exports from vendors.

## Investigation exercise

1. Load the sample. Compare the four source shares and the weekday/weekend rhythm.
2. Investigate the unusually busy periods and look for unusual authentication activity, repeated failure, or a new IP.
3. Filter the same actor or IP across sources and examine the target column. Select a UTC day on the chart to narrow the investigation, then clear the day to see the full sequence.
4. Decide what the logs actually show, what remains an inference, and what further evidence is needed. A shared IP or username does not establish a person's identity.

<details>
<summary>Analyst notes — spoilers</summary>

- April 10: unrelated automation activity in GitHub is a benign distraction.
- April 22–23: one synthetic account has repeated failed authentication followed by a successful session from an unfamiliar documentation IP. The same account/IP appears in Workspace, GitHub and GCP, including unusual read/download activity and one denied request.
- April 23: fictional administrator revocation/reset events appear; no further events from that unfamiliar IP are present in this fixture. This supports a containment hypothesis, not proof of effective containment in the real world.
- 3,835 events, of which 57 share that unfamiliar IP. 1,565 Okta, 1,147 Google Workspace, 649 GitHub and 474 GCP.
- A credible alternative interpretation requires corroboration from identity/session evidence, source scope, endpoint telemetry and authorized investigation context. Reads do not establish that data was successfully exfiltrated.

</details>

The generator is deterministic and dependency-free. Native Okta parsing exists; other sources are explicitly labeled normalized records, not claims of native schema coverage. The tool does not determine maliciousness.
