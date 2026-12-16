# cybersecurity-analyst-defense — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Detection pack: SIEM SQL + guardrail functions with outputs, triage table, containment runbook

## Submission checklist

1. Detection pack — runnable artefacts, each with its actual output on the supplied data:
2. Triage evidence table: every alert the pack raises on the dataset, classified by CIA pillar (Lesson 1), asset tier, and CVSS/KEV/exposure priority P0–P3 with SLA hours from prioritizePatch logic (Lesson 10).
3. Containment runbook (one page): for the highest-priority alert — network isolation → volatile evidence capture → secret rotation → clean rebuild, in that order (Lesson 11), plus the preventive controls that would have stopped it (least-privilege RBAC, phishing-resistant MFA, firewall ACLs — Lessons 2 and 6).
4. Brief (300–500 words): what the pack detects, what it deliberately does not, and the false-positive risk of each threshold.
5. Reconciliation / self-check: alert counts tie out — total failed logins in Q1 = sum of per-IP counts in Q2 plus sub-threshold IPs, counted and named; every CRITICAL alert in Q3 appears exactly once in the triage table.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: fictional SOC dataset (synthetic; no real hosts, people or secrets)

Tables supplied (recreate them exactly in your SQL tool): `auth_logs(event_id, ts, username, src_ip, host_id, result)` where `result` is `success`/`failed`; `assets(host_id, hostname, asset_tier, owner_team)`; `alerts(alert_id, host_id, severity, title, cvss, kev, internet_exposed)`.

**Q1/Q2 facts your queries must reproduce:** 37 failed logins in total. Failed counts by source IP: `203.0.113.14` = 14, `198.51.100.23` = 9, `192.0.2.77` = 6, and 8 further failures spread across sub-threshold IPs (`203.0.113.99` = 2, `198.51.100.8` = 2, `192.0.2.15` = 2, `203.0.113.201` = 1, `198.51.100.240` = 1). Use threshold ≥ 3 failures for Q2 (`HAVING`), filtering `result = 'failed'` in `WHERE` before grouping. (These are documentation-range IPs, deliberately non-routable.) Seed rows: generate one `auth_logs` row per failure above with distinct `event_id`/`ts` values inside one fictional day, usernames drawn from `a.osei, m.lind, j.park, r.diaz, svc_backup`, host_ids drawn from the asset table below, plus 20 `success` rows so the `WHERE` filter matters. State your seed row count in the reconciliation.

| host_id | hostname | asset_tier | owner_team |
|---|---|---|---|
| H-01 | vpn-gateway-01 | CRITICAL | Network |
| H-02 | db-prod-01 | CRITICAL | Data |
| H-03 | web-prod-01 | CRITICAL | Platform |
| H-04 | ws-finance-07 | STANDARD | Finance IT |
| H-05 | ws-hr-03 | STANDARD | People IT |
| H-06 | print-01 | LOW | Office IT |

### Alerts table (Q3 + triage inputs — use every row)

| alert_id | host_id | severity | title | CVSS | KEV listed | Internet-exposed |
|---|---|---|---|---:|---|---|
| AL-101 | H-01 | high | Repeated VPN auth failures from single source | 9.8 | yes | yes |
| AL-102 | H-02 | high | Database admin port reachable from office LAN | 9.1 | no | no |
| AL-103 | H-03 | high | Web shell pattern in upload directory | 8.8 | yes | yes |
| AL-104 | H-01 | high | Impossible-travel login for admin account | 7.5 | no | yes |
| AL-105 | H-02 | high | Bulk export by dormant service account | 6.5 | no | no |
| AL-106 | H-99 | high | Beaconing to rare external domain | 8.1 | no | yes |
| AL-107 | H-98 | medium | Unregistered host scanning internal range | 5.3 | no | no |
| AL-108 | H-04 | medium | Macro document opened, no payload observed | 4.2 | no | no |

Note H-99 and H-98 have **no asset record** — your Q3 join choice decides whether AL-106/AL-107 are visible; address that explicitly. Q3 must surface high-severity alerts on CRITICAL hosts first.

### Guardrail-code inputs (test your functions on exactly these)

- Log line for IOC extraction/redaction: `2026-01-05T09:14:02Z auth failure user=a.osei src=203.0.113.14 api_key=FAKE-KEY-1234567890 password=FAKE-PASS-ExampleOnly token=FAKE-TOKEN-abcdef` — no secret value may survive redaction; the IP must be extracted.
- Firewall rules to audit: `0.0.0.0/0 -> 22/tcp allow`; `0.0.0.0/0 -> 443/tcp allow`; `10.0.0.0/8 -> 3389/tcp allow`; `0.0.0.0/0 -> 23/tcp allow` (Telnet); `10.0.0.0/8 -> 5432/tcp allow`; `0.0.0.0/0 -> 5432/tcp allow`.
- URLs for the phishing scorer: `https://paypa1-secure-login.example.xyz/verify` (typosquat + urgency path); `https://login.microsoftonline.com/` (benign); `https://harbour-legal.example.com/client-portal` (benign fictional client portal). Name the signals; a benign URL must pass unflagged, and TLD alone must not convict.
- Password candidates: `Short1!` (too short); `Password123456!` (long but on the supplied leaked/common list: `password123456`, `qwerty123456`, `letmein123456` — check case-insensitively and common variants); `Tr7!wqZ9#mPx2L` (should pass: ≥12 chars, mixed classes, not leaked).
- RBAC facts: teams are Network, Data, Platform, Finance IT, People IT, Office IT, SOC; there is currently one shared `root` login (to be removed in your prevention section); SMS is currently an MFA fallback (address it against phishing-resistant MFA).

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: SQL SIEM detections & asset correlation, Automated guardrail code, Prevention controls (identity & perimeter), Triage, CVSS SLAs & containment sequence.

## Rubric (published before you start)

### SQL SIEM detections & asset correlation — 25 points (core)

Full marks: All three queries run as submitted on the supplied tables; explicit columns; WHERE filters rows before GROUP BY, HAVING only thresholds groups; Q3 joins on host_id and surfaces CRITICAL hosts first; outputs pasted match the queries

Common deductions: SELECT *; threshold in WHERE; join that drops alerts with no asset row without comment; output that the submitted query cannot produce

### Automated guardrail code — 20 points (core)

Full marks: IOC extractor returns IPs and a redacted log with no secret surviving; firewall auditor blocks 0.0.0.0/0 on 22/23/3389/5432 and Telnet anywhere, allows public 443; phishing scorer returns score + named signals; password validator enforces ≥12 chars, mixed classes, leaked-password block; benign inputs pass unflagged

Common deductions: Secret left in "redacted" output; HTTPS blocked or admin port allowed; score with no signals; validator that accepts Password123

### Prevention controls (identity & perimeter) — 15 points (core)

Full marks: Named RBAC roles at least privilege (no shared root); phishing-resistant MFA (FIDO2/WebAuthn) with weak fallback explicitly removed; firewall policy stated as rules, not adjectives

Common deductions: "Use strong passwords and MFA" with no roles/factors named; SMS fallback retained silently; shared admin account left in place

### Triage, CVSS SLAs & containment sequence — 20 points (core)

Full marks: Every raised alert in the triage table with CIA class, tier, P0–P3 and SLA hours matching Lesson 10 logic (KEV + exposed or CVSS ≥9.0 → P0/24h, etc.); containment order is isolate → capture evidence → rotate secrets → rebuild; nothing wiped before capture

Common deductions: Priority that contradicts the CVSS/KEV inputs; disk wiped/reimaged before logs captured; rotation omitted for secrets the host could read

### Evidence & reconciliation — 10 points

Full marks: Q1/Q2 counts tie out with sub-threshold IPs counted; triage table and Q3 output contain the same alert IDs; dataset size and exclusions stated

Common deductions: Alert counts that don't sum; alerts in the table no query raised; silent exclusions

### Brief communication — 10 points

Full marks: 300–500 words, plain language, each threshold's false-positive cost named; limits of the pack stated honestly; no invented incidents or outcomes

Common deductions: "Enterprise-grade SOC" overclaim; thresholds asserted with no tuning rationale; over/under length

## Graded sample (SAMPLE)

Sample total: **84/100 — Pass (SAMPLE, not a real student)**

On the supplied dataset the sample's Q1 returns 37 failed logins; Q2 groups them into 3 source IPs at or above the ≥3 threshold (14, 9 and 6 failures) with 8 further failures spread across sub-threshold IPs, which the reconciliation counts correctly (14+9+6+8 = 37). Q3 surfaces 5 high-severity alerts on CRITICAL hosts. The guardrails redact secrets cleanly, block the open admin ports, and flag the typosquatted URL with named signals. Weaknesses: Q3's INNER JOIN silently drops 2 alerts whose host_id has no asset record — exactly the unregistered-host case a SOC most needs to see; the brute-force threshold has no time window, so 3 failures across a month alert identically to 3 in a minute (the brief never discusses this); the prevention section keeps SMS as an MFA fallback "for executives", contradicting Lesson 2; and the runbook rotates secrets before capturing volatile logs in the P0 branch, reversing the Lesson 11 order under time pressure.

- SQL SIEM detections & asset correlation: 21/25 — Queries run, explicit columns, WHERE/HAVING used correctly, outputs match. −4: INNER JOIN drops 2 alerts on unregistered hosts without comment; a LEFT JOIN with a NULL-tier flag is the detection this dataset was designed to test.
- Automated guardrail code: 17/20 — Redaction leaves no secret, firewall rules correct including public 443 allowed, phishing signals named, benign URL unflagged. −3: password validator checks length/classes but its leaked-password list misses a supplied common password variant, and the phishing scorer flags a legitimate .xyz domain on TLD alone.
- Prevention controls: 12/15 — Named RBAC roles, least privilege, firewall rules stated concretely. −3: SMS MFA fallback retained for executives — the highest-value accounts get the weakest factor, and the brief doesn't flag the trade-off.
- Triage, CVSS SLAs & containment: 16/20 — Priorities and SLA hours match the CVSS/KEV/exposure inputs; CIA classes correct. −4: P0 branch rotates secrets before volatile capture, and one P1 is labelled P0 in the runbook heading, so the SLA clock in the table and the runbook disagree.
- Evidence & reconciliation: 9/10 — 37 failed logins fully accounted for (29 above threshold + 8 sub-threshold); alert IDs consistent between Q3 and the triage table. −1: dataset row count stated but the 2 dropped unregistered-host alerts are not counted anywhere.
- Brief communication: 9/10 — Plain, specific, false-positive cost of the ≥3 threshold discussed. −1: claims the pack "catches brute force in real time" — nothing in the pack measures time.
