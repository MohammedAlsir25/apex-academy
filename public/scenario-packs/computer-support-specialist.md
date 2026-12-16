# computer-support-specialist — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Service-desk playbook + 6 worked tickets

## Submission checklist

1. Service-desk playbook (one document):
2. Six worked tickets against supplied scenario cards (see §5 flag), covering at minimum: a POST/no-boot fault, a DHCP failure, a DNS failure, a disk/service endpoint fault, a P1 multi-user outage, and an MFA reset request under social-engineering pressure. Each ticket shows: intake answers, layer-by-layer isolation, evidence gathered, priority + SLA from the routing rules, resolution or Tier-2 handoff, and verification step.
3. Brief (300–500 words): how the playbook keeps speed and security together, and where it deliberately slows a ticket down.
4. Reconciliation / self-check: ticket counts by priority in the worked set tie to the SLA table (every P1 shows on-call paged, every SLA matches its priority); subnet table arithmetic re-derived in the document; every worked ticket's priority re-checked against the ≥25 / ≥5 / core-down rules with any judgement call named.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: “Harbour Legal” service desk (fictional)

Harbour Legal is an invented 58-device office. Network facts: office LAN `192.168.40.0/24` today; a proposed segmented office subnet must fit **58 devices** (compare /24 = 254 usable hosts with /26 = 62); default gateway `192.168.40.1`; internal DNS server `192.168.40.10`; DHCP scope `192.168.40.100–192.168.40.200`. Endpoint thresholds to apply: disk ≥ 90% full = act now; sustained memory ≥ 90% = investigate; a stopped business-critical service = escalate if restart fails once. Routing rules: core service down **or** ≥ 25 users affected → **P1, 15-minute SLA, page on-call**; ≥ 5 users → **P2, 60 minutes**; otherwise **P3, 240 minutes**. MFA policy facts: no resets over chat/email; out-of-band identity verification first; one-time token expiry 30 minutes; plaintext passwords forbidden.

### The six supplied tickets (work all six; do not invent different tickets)

| Ticket | Intake facts supplied | Evidence supplied |
|---|---|---|
| T1 POST/no-boot | 1 user, desktop `HL-WS-014`; “black screen, fans spin”; worked yesterday; no recent changes reported | No POST beep/display; monitor and cable tested good on another PC; keyboard lights do not toggle; OS never starts loading |
| T2 DHCP failure | 1 user, laptop `HL-LT-032`; “no internet” after moving desks; colleagues on same switch are fine | `ipconfig`: IPv4 `169.254.18.44`, no default gateway; link light on; cable reseated, still APIPA after `ipconfig /renew` times out |
| T3 DNS failure | 8 users on one floor; internal file share works, websites “not found”; started after weekend maintenance | Valid `192.168.40.x` addresses; `ping 192.168.40.1` replies; `ping 8.8.8.8` replies; `nslookup intranet.harbourlegal.local` times out against `192.168.40.10` |
| T4 Disk/service endpoint fault | 24 users in one department cannot open the shared case-files drive; no core service down; error began this morning | File server `HL-FS-01` reachable by ping; case-files service stopped; system disk 96% full; one restart attempt failed with “insufficient disk space” in the event log |
| T5 P1 multi-user outage | 40 users across two floors; core case-management system unreachable; phones (VoIP) also down on those floors | Core switch `HL-SW-CORE` not responding to ping; other floors normal; no planned maintenance; impact started 09:12 |
| T6 MFA reset under pressure | Caller claiming to be a partner’s assistant demands an MFA reset over chat “in the next 5 minutes” before a client call; refuses video verification; offers the partner’s date of birth as “proof” | Account `partner.assistant` shows 3 failed MFA prompts in the last hour from an unfamiliar location; no manager confirmation available yet |

For each ticket show intake (error, scope, recent changes), layer-by-layer isolation, the evidence above, priority/SLA from the routing rules, resolution or Tier-2 handoff (impact, blast radius, verified layers, exact outputs, steps tried, timestamps), and a verification step. Note T4 affects 24 users with no core service down — route it by the rules, not by urgency of tone.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Diagnostic playbook (POST, OSI, network, endpoint), Worked tickets: intake, triage & SLA routing, Escalation handoffs & KB/RCA, Zero-Trust MFA & credential security.

## Rubric (published before you start)

### Diagnostic playbook (POST, OSI, network, endpoint) — 25 points (core)

Full marks: POST faults separated from OS faults before reinstall is mentioned; OSI checks bottom-up with a named test per layer; 169.254.x.x read as DHCP failure, gateway and DNS distinguished by evidence (ping gateway vs nslookup); disk/service/memory thresholds stated; subnet usable-host maths correct (/24=254, /26=62)

Common deductions: OS reinstall as first step; jumping to Layer 7 with Layer 1 unchecked; DNS blamed when the IP is APIPA; usable hosts off by the −2 reserved addresses

### Worked tickets: intake, triage & SLA routing — 20 points (core)

Full marks: All six scenarios worked end-to-end; intake captures error/scope/recent changes; priority follows the deterministic rules (core-down or ≥25 users → P1/15 min/page on-call; ≥5 → P2/60; else P3/240); resolution or escalation matches the evidence; verification step closes each ticket

Common deductions: Priority by gut feel or requester seniority; P1 without on-call page; ticket closed with no verification; scope never established

### Escalation handoffs & KB/RCA — 15 points (core)

Full marks: Tier-2 handoff packs impact, blast radius, verified layers, exact CLI outputs, steps tried and timestamps so nothing is repeated; KB article title matches what a user would search, with fix + verification steps; RCA blameless and process-focused

Common deductions: "User broken please fix" handoff; KB title in engineer jargon; RCA that blames a person instead of the process

### Zero-Trust MFA & credential security — 20 points (core)

Full marks: Out-of-band verification (manager/directory/live check) before any reset; one-time token with 15–30 min expiry; plaintext passwords and chat-based resets explicitly forbidden; the pressured/urgent scenario is refused and rerouted through the SOP, not around it

Common deductions: Reset on a chat request; temporary password emailed; "executive exception" path; token with no expiry

### Reconciliation & self-check — 10 points

Full marks: Priority counts, SLA minutes and on-call flags consistent across playbook, tickets and summary; subnet arithmetic shown; judgement calls (e.g. borderline user counts) named rather than hidden

Common deductions: Summary counts that don't match the tickets; SLA that contradicts its priority; silent reclassification

### Brief communication — 10 points

Full marks: 300–500 words, plain language, speed-vs-security trade-off addressed honestly; no invented outcomes or employer claims

Common deductions: "World-class service desk" overclaim; security steps described as bureaucracy; over/under length

## Graded sample (SAMPLE)

Sample total: **87/100 — Pass (SAMPLE, not a real student)**

The sample playbook isolates POST faults before OS work, walks OSI bottom-up with named tests, reads a 169.254.x.x address correctly as DHCP failure, and sizes a 58-device office onto a /26 (62 usable hosts) with the arithmetic shown. The six worked tickets cover the required spread; the P1 outage (core service down, 40 users) pages on-call inside the 15-minute SLA, and the pressured MFA reset is refused over chat and rerouted to out-of-band verification with a 30-minute one-time token. Weaknesses: the subnet decision leaves only 4 spare addresses with no growth note; one ticket affecting 24 users (no core service down) is correctly routed P2 in the ticket but called "P1" in the brief's summary; the Tier-2 handoff for the DNS ticket omits timestamps; and the KB article is titled with engineer terminology ("DHCP scope exhaustion remediation") rather than words a user would search.

- Diagnostic playbook: 22/25 — POST/OS separation, bottom-up OSI with tests, APIPA→DHCP and gateway-vs-DNS evidence all correct; subnet maths right. −3: /26 for 58 devices leaves 4 spare hosts and the playbook never flags the growth risk or the /24 alternative the course's own KB lesson uses.
- Worked tickets & SLA routing: 18/20 — Intake complete, priorities follow the ≥25/≥5/core-down rules, P1 paged on-call, every ticket verified before closure. −2: the 24-user ticket's intake never asks the recent-changes question, so a change-related cause is ruled out by luck, not evidence.
- Escalation handoffs & KB/RCA: 13/15 — Handoff packs impact, verified layers, CLI outputs and steps tried; RCA is blameless and process-focused. −2: DNS handoff has no timestamps, and the KB title is unsearchable by the users it is meant to deflect.
- Zero-Trust MFA & credential security: 17/20 — Chat reset refused, out-of-band verification completed, 30-minute one-time token issued, plaintext ban explicit. −3: SOP allows manager approval as a *substitute* for the live identity check rather than an addition to it — one compromised manager account then defeats the control.
- Reconciliation & self-check: 8/10 — SLA minutes and on-call flags consistent; subnet arithmetic re-derived. −2: brief summary counts two P1s where the tickets contain one (the 24-user P2 mislabelled), so the self-check the rubric requires would have caught it and evidently wasn't run.
- Brief communication: 9/10 — Plain, honest about where the playbook deliberately slows tickets down. −1: the P1/P2 mislabel above.
