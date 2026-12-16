import type { Course } from '../curriculum-types';

export const CYBERSECURITY_COURSE: Course = {
  id: 'cybersecurity-analyst-defense',
  slug: 'cybersecurity-analyst-defense',
  track: 'Data, SQL & IT Operations',
  level: 'Intermediate',
  title: 'Cyber Security',
  subtitle:
    'Starts with the basics — the CIA Triad (confidentiality, integrity, availability) and access controls — then builds to writing SQL queries over security logs, spotting phishing and risky firewall rules in code, scoring vulnerabilities, and a final incident-response project. From Lesson 3 you write SQL and small scripts, so some coding familiarity helps; Lesson 1 is free to check the level.',
  instructor: {
    name: 'Apex Academic Board',
    role: 'Curriculum Review Council',
    organization: 'Apex Academy',
  },
  thumbnailKey: 'data-cloud',
  primaryMode: 'sandbox',
  primaryRuntime: 'sql',
  capstoneTitle: 'SOC Threat Detection & Incident Containment Engine',
  capstoneSummary:
    'Assemble SQL SIEM alert queries, automated IOC log extractors, firewall port validators, phishing risk scorers, and P0–P3 CVSS containment runbooks into a complete SOC defense playbook.',
  capstoneDeliverables: [
    'CIA Triad incident classification & Zero-Trust MFA/RBAC blast-radius controls',
    'Live SQL SIEM queries isolating brute-force IPs and critical-asset compromises',
    'JavaScript & Python validators for IOC log extraction, firewall ACLs, phishing & password entropy',
    'Verified SOC Incident Response Final project assessed by structured self-check against the published rubric',
  ],
  outcomes: [
    'Classify security incidents across Confidentiality, Integrity, and Availability accurately',
    'Write SQL SIEM queries joining authentication logs with asset criticality tiers',
    'Detect brute-force attacks, risky firewall rules, and typosquatted phishing URLs in code',
    'Lead structured containment, evidence preservation, and CVSS SLA remediation',
  ],
  modules: [
    {
      id: 'sec-m1',
      number: '01',
      title: 'CIA Triad & Threat Surface Fundamentals',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'deliverable',
      lessonSummary:
        'Every defensive decision maps back to three pillars: **Confidentiality** (only authorized eyes see secrets), **Integrity** (data is never silently altered), and **Availability** (systems stay online). Classify real breaches accurately before writing detection rules.',
      keyConcepts: [
        'Confidentiality vs Integrity vs Availability breach signatures',
        'Separating data exposure from tampering or denial-of-service',
        'Choosing the right immediate containment action for each pillar',
      ],
      architectureNote:
        'Misclassifying an incident delays the right containment: restoring a backup fixes Availability, whereas rotating leaked secrets fixes Confidentiality.',
      deliverableTitle: 'Classify 3 Production Security Incidents Across CIA',
      deliverablePrompt:
        'An attacker exposes an S3 bucket of customer invoices (leak), another alters payroll bank routing numbers, and a botnet floods your checkout API. Map the exposed S3 bucket breach and explain immediate Confidentiality containment.',
      acceptanceCriteria: [
        'Identifies Confidentiality as the violated pillar for exposed invoices',
        'Includes revoking/blocking public access and rotating exposed tokens',
        'Distinguishes integrity tampering from availability floods',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 01 of 12 · CIA Risk Compass',
        diagram: {
          type: 'flow',
          title: 'Matching Breach Symptom to CIA Pillar',
          caption: 'Identify which security guarantee failed first so your first containment move stops the real damage.',
          nodes: ['Leaked Data → Confidentiality', 'Altered Records → Integrity', 'Outage Flood → Availability'],
        },
        sections: [
          {
            heading: 'Why CIA Is a Triage Tool, Not Textbook Trivia',
            explanation:
              'When an alert fires at 2 AM, you do not have time to guess. If unauthorized viewers read private records, **Confidentiality** failed—lock access and revoke keys. If someone silently changed numbers in a ledger, **Integrity** failed—freeze writes and compare checksums.',
          },
          {
            heading: 'Blast Radius First',
            explanation:
              'Always estimate what data or accounts are exposed within the first 10 minutes so legal, engineering, and incident commanders act on facts.',
          },
        ],
        liveExample: {
          title: 'Live Example: S3 Bucket Leak Triage',
          description: 'Immediate containment sequence for public customer data exposure.',
          code: 'Primary Pillar: Confidentiality\nAction 1: Block public ACL/bucket policy immediately.\nAction 2: Audit access logs to count unique external IPs and rotate exposed API keys.',
          expectedOutput: 'Stops ongoing exfiltration before forensic review.',
        },
        commonMistake: {
          title: 'Rebooting a Server After a Data Leak',
          wrongWay: '"Someone downloaded our private keys—let’s restart the server!"',
          rightWay: '"Revoke/rotate leaked credentials and block public bucket permissions immediately."',
          whyItHappens:
            'Rebooting helps Availability outages, not stolen Confidentiality credentials that already left the network.',
        },
        tryItMission:
          'Select the violated pillar for the exposed invoice bucket and write a concise immediate containment plan.',
      },
      knowledgeCheck: {
        question: 'An attacker silently changes bank routing numbers inside a payment table without crashing the server. Which CIA pillar was breached?',
        options: [
          'Integrity',
          'Availability',
          'Physical cooling',
        ],
        correctIndex: 0,
        explanation: 'Unauthorized modification of trustworthy data violates Integrity.',
      },
      hints: [
        'Publicly readable private customer invoices violate Confidentiality.',
        'Mention locking public access or rotating keys/credentials in your containment plan.',
      ],
      referenceSolution: `1. Exposed Invoices Pillar: Confidentiality — unauthorized users read private customer records
2. Immediate Containment: Lock the bucket ACL to private immediately, inspect access logs for external IPs, and rotate any credentials or tokens referenced in those invoices.`,
      deliverableFields: [
        {
          id: 'cia_pillar',
          label: 'Violated Pillar for Exposed Invoices',
          placeholder: 'Select pillar',
          type: 'select',
          options: [
            'Confidentiality — unauthorized users read private customer records',
            'Availability — checkout server ran out of memory',
            'Integrity — CSS theme colors shifted slightly',
          ],
          helperText: 'Choose the exact security pillar violated by public data exposure.',
          validationRule: {
            exactOption: 'Confidentiality — unauthorized users read private customer records',
            errorMessage: 'Public exposure of private invoices violates Confidentiality.',
          },
        },
        {
          id: 'containment_plan',
          label: 'Immediate Containment Steps',
          placeholder: 'Describe closing public access, checking access logs, and rotating keys...',
          type: 'textarea',
          helperText: 'Include `rotate` or `access` actions (25+ chars).',
          validationRule: {
            minLength: 25,
            mustContain: ['access'],
            errorMessage: 'Explain locking public access and reviewing/rotating credentials.',
          },
        },
      ],
    },

    {
      id: 'sec-m2',
      number: '02',
      title: 'Least Privilege & Zero-Trust Identity Controls',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'deliverable',
      lessonSummary:
        'Identity is the modern perimeter. Apply the **Principle of Least Privilege** and **Zero-Trust verification** so a single stolen password or compromised contractor laptop never grants admin keys to your whole cloud.',
      keyConcepts: [
        'Granting only the exact permissions needed for a specific role',
        'Why shared root logins destroy audit accountability',
        'Phishing-resistant MFA (FIDO2/WebAuthn) vs weak SMS codes',
      ],
      architectureNote:
        'Most breaches start with an over-privileged account. Scoping a billing service token to `invoices:read` turns a worst-case breach into a minor event.',
      deliverableTitle: 'Design a Least-Privilege Access Policy',
      deliverablePrompt:
        'A startup gives every intern shared root database credentials and uses SMS MFA. Specify the policy upgrades required for Zero-Trust compliance.',
      acceptanceCriteria: [
        'Replaces shared root credentials with individual named RBAC accounts',
        'Upgrades SMS MFA to authenticator/hardware FIDO2 keys',
        'Enforces read-only scoping where write access is unnecessary',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 02 of 12 · Identity & Blast Radius',
        diagram: {
          type: 'osi-layers',
          title: 'Zero-Trust Access Stack',
          caption: 'Every request verifies identity (MFA), device posture, and narrow role permissions before reaching data.',
          nodes: ['Named User + FIDO2 MFA', 'Scoped RBAC Policy', 'Audited Data Access'],
        },
        sections: [
          {
            heading: 'Stop Sharing Root Accounts',
            explanation:
              'When 5 engineers share `admin@company.com`, audit logs cannot tell who ran a destructive query—and removing one departing employee forces rotating keys for everyone. Always issue **named individual identities** mapped to specific **RBAC** roles.',
          },
        ],
        liveExample: {
          title: 'Live Example: Scoped Role vs Wildcard Admin',
          description: 'Replace `*:*` admin permissions with narrow task scopes.',
          code: 'Bad:  role="intern", policy="admin:*"\nGood: role="analytics_intern", policy="analytics_warehouse:SELECT"',
          expectedOutput: 'Eliminates accidental drops and limits breach impact.',
        },
        commonMistake: {
          title: 'Treating VPN Connected = Fully Trusted',
          wrongWay: '"They logged into the office VPN once, so let them access production DBs without MFA."',
          rightWay: '"Verify per-session identity, enforce phishing-resistant MFA, and scope database roles."',
          whyItHappens:
            'Flat internal networks let malware move laterally from one laptop to core databases.',
        },
        tryItMission:
          'Select the Zero-Trust identity control and outline how you revoke shared root access.',
      },
      knowledgeCheck: {
        question: 'Why does Least Privilege ban granting wildcard `*:*` permissions to everyday service accounts?',
        options: [
          'Scoping permissions limits the blast radius if a single token or account is compromised',
          'Wildcard characters slow down CPU clock speeds by 50%',
          'Least Privilege disables HTTPS encryption',
        ],
        correctIndex: 0,
        explanation: 'Narrow permissions cap what an attacker can read or destroy if an account is stolen.',
      },
      hints: [
        'Pick individual named RBAC roles paired with phishing-resistant MFA.',
        'Include `rbac` or `mfa` in your policy rollout note.',
      ],
      referenceSolution: `1. Primary Upgrade: Eliminate shared root logins, assign named individual RBAC roles with read-only defaults, and enforce FIDO2/authenticator MFA
2. Migration Plan: Issue named accounts with RBAC scoping, enforce MFA before cutting over, and revoke the shared root credential immediately.`,
      deliverableFields: [
        {
          id: 'zt_control',
          label: 'Core Identity Upgrade',
          placeholder: 'Select upgrade',
          type: 'select',
          options: [
            'Eliminate shared root logins, assign named individual RBAC roles, and enforce phishing-resistant MFA',
            'Keep one shared root password in a Slack channel for speed',
            'Turn off MFA to reduce support tickets',
          ],
          helperText: 'Choose the Zero-Trust policy.',
          validationRule: {
            exactOption: 'Eliminate shared root logins, assign named individual RBAC roles, and enforce phishing-resistant MFA',
            errorMessage: 'Zero Trust requires named RBAC roles and strong MFA.',
          },
        },
        {
          id: 'policy_rollout',
          label: 'Least-Privilege Cutover Note',
          placeholder: 'Explain replacing shared accounts and scoping RBAC roles...',
          type: 'textarea',
          helperText: 'Mention `mfa` or `rbac` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['mfa'], errorMessage: 'Reference MFA enforcement in your cutover plan.' },
        },
      ],
    },

    {
      id: 'sec-m3',
      number: '03',
      title: 'SIEM Security Log Triage With SQL',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Security Operations Centers (SOCs) ingest millions of login events daily. Use SQL `SELECT`, `WHERE`, and `ORDER BY` to filter `auth_logs` down to suspicious failed root or high-privilege logins.',
      keyConcepts: [
        'Filtering security events by `status` and target `username`',
        'Sorting chronological attack timelines cleanly',
        'Inspecting source IPs before raising an escalation',
      ],
      architectureNote:
        'Clean triage queries turn noisy raw telemetry into actionable timelines within seconds.',
      deliverableTitle: 'Filter Failed High-Privilege Logins',
      deliverablePrompt:
        'Query `auth_logs` to return `event_id, username, source_ip, event_time` where `status = \'FAILED\'`, ordered by `event_id ASC`.',
      acceptanceCriteria: [
        'Filters rows strictly to `status = \'FAILED\'`',
        'Selects the 4 requested columns clearly',
        'Orders chronologically by `event_id ASC`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 03 of 12 · SIEM Event Filter',
        diagram: {
          type: 'table-join',
          title: 'Filtering High-Noise Auth Telemetry',
          caption: 'Filter out normal SUCCESS traffic so failed intrusion attempts surface cleanly.',
          nodes: ['auth_logs (All Events)', "WHERE status = 'FAILED'", 'Suspicious Timeline'],
        },
        sections: [
          {
            heading: 'Precision Over Noise',
            explanation:
              'A production SOC sees thousands of valid logins every minute. Filtering on `WHERE status = \'FAILED\'` immediately reveals credential stuffing and unauthorized probes.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT event_id, username, source_ip, event_time\nFROM auth_logs\nWHERE status = 'FAILED'\nORDER BY event_id ASC;",
          },
        ],
        liveExample: {
          title: 'Live Example: Query Failed Events',
          description: 'Filter `auth_logs` down to failures.',
          code: "SELECT event_id, username, source_ip, event_time\nFROM auth_logs\nWHERE status = 'FAILED'\nORDER BY event_id ASC;",
          expectedOutput: 'Returns all failed login attempts in chronological order.',
        },
        commonMistake: {
          title: 'Using `SELECT *` on High-Volume SIEM Tables',
          wrongWay: 'SELECT * FROM auth_logs;',
          rightWay: "SELECT event_id, username, source_ip, event_time FROM auth_logs WHERE status = 'FAILED';",
          whyItHappens:
            'Omitting `WHERE` mixes normal user logins with active intrusion attempts.',
        },
        tryItMission:
          'Write the `WHERE status = \'FAILED\'` query on `auth_logs` and click Run & Verify Tests.',
      },
      knowledgeCheck: {
        question: 'Why do SOC analysts filter `auth_logs` with `WHERE status = \'FAILED\'` before escalating?',
        options: [
          'It separates failed intrusion attempts from high-volume legitimate logins',
          'It permanently deletes user passwords from disk',
          'It disables TLS encryption',
        ],
        correctIndex: 0,
        explanation: 'Filtering removes benign noise so failed login bursts stand out cleanly.',
      },
      hints: [
        "Use `WHERE status = 'FAILED'`.",
        'Select `event_id, username, source_ip, event_time` and add `ORDER BY event_id ASC`.',
      ],
      referenceSolution: `SELECT event_id, username, source_ip, event_time
FROM auth_logs
WHERE status = 'FAILED'
ORDER BY event_id ASC;`,
      starterCode: `-- Return event_id, username, source_ip, event_time for FAILED logins
SELECT event_id, username, source_ip, event_time
FROM auth_logs
-- Add WHERE status = 'FAILED' ORDER BY event_id ASC`,
      sqlTables: {
        auth_logs: [
          { event_id: 101, username: 'maya.lin', source_ip: '10.0.4.12', status: 'SUCCESS', event_time: '02:01:10' },
          { event_id: 102, username: 'root', source_ip: '185.220.101.9', status: 'FAILED', event_time: '02:02:04' },
          { event_id: 103, username: 'root', source_ip: '185.220.101.9', status: 'FAILED', event_time: '02:02:09' },
          { event_id: 104, username: 'devon.b', source_ip: '10.0.4.25', status: 'SUCCESS', event_time: '02:03:00' },
          { event_id: 105, username: 'admin', source_ip: '185.220.101.9', status: 'FAILED', event_time: '02:03:18' },
          { event_id: 106, username: 'svc_deploy', source_ip: '45.95.147.2', status: 'FAILED', event_time: '02:04:40' },
        ],
      },
      sandboxTests: [
        {
          id: 't1',
          label: 'Returns strictly the 4 FAILED login rows',
          expression: 'rows.length === 4 && rows.every(r => r.username && r.source_ip)',
          expectedDescription: '4 failed rows returned',
        },
        {
          id: 't2',
          label: 'Includes expected columns ordered chronologically',
          expression: 'columns.includes("event_id") && rows[0].event_id === 102 && rows[3].event_id === 106',
          expectedDescription: 'Sorted from event_id 102 to 106',
        },
      ],
    },

    {
      id: 'sec-m4',
      number: '04',
      title: 'Detecting Brute-Force IPs With GROUP BY & HAVING',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'One mistyped password is human error; 4+ failures from one IP in seconds is a brute-force attack. Group failed events by `source_ip` and filter using `HAVING COUNT(*) >= 3` to detect automated attackers.',
      keyConcepts: [
        'Aggregating failed logins per `source_ip` with `COUNT(*)`',
        'Why `HAVING` filters grouped totals while `WHERE` filters raw rows',
        'Thresholding alerts to avoid SOC false-positive fatigue',
      ],
      architectureNote:
        'Good detection engineering sets alert thresholds high enough to catch real scanners without paging engineers on single typos.',
      deliverableTitle: 'Write a Brute-Force IP Detection Query',
      deliverablePrompt:
        'Query `auth_logs` where `status = \'FAILED\'`, group by `source_ip`, alias `COUNT(*) AS fail_count`, and keep only IPs with `HAVING COUNT(*) >= 3`.',
      acceptanceCriteria: [
        'Filters failed events before grouping',
        'Groups by `source_ip` with `COUNT(*) AS fail_count`',
        'Returns only attacker IPs reaching threshold >= 3',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 04 of 12 · Brute-Force Threshold Rule',
        diagram: {
          type: 'flow',
          title: 'SIEM Aggregation Pipeline',
          caption: 'Filter failures -> Count per IP -> Trigger alert only when failures cross threshold.',
          nodes: ["WHERE status = 'FAILED'", 'GROUP BY source_ip', 'HAVING COUNT(*) >= 3'],
        },
        sections: [
          {
            heading: 'WHERE vs HAVING in Threat Detections',
            explanation:
              'Use `WHERE` first to keep only `FAILED` events, then `GROUP BY source_ip`, and finally `HAVING COUNT(*) >= 3` to emit an alert only when one IP exceeds 2 failures.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT source_ip, COUNT(*) AS fail_count\nFROM auth_logs\nWHERE status = 'FAILED'\nGROUP BY source_ip\nHAVING COUNT(*) >= 3;",
          },
        ],
        liveExample: {
          title: 'Live Example: Threshold Alert Query',
          description: 'Count failed attempts per IP above threshold.',
          code: "SELECT source_ip, COUNT(*) AS fail_count\nFROM auth_logs\nWHERE status = 'FAILED'\nGROUP BY source_ip\nHAVING COUNT(*) >= 3;",
          expectedOutput: 'Flags 185.220.101.9 with fail_count = 4.',
        },
        commonMistake: {
          title: 'Putting `COUNT(*)` Inside `WHERE`',
          wrongWay: 'WHERE COUNT(*) >= 3',
          rightWay: 'GROUP BY source_ip HAVING COUNT(*) >= 3',
          whyItHappens:
            '`WHERE` evaluates individual rows before `GROUP BY` counts exist.',
        },
        tryItMission:
          'Write the brute-force detection rule returning `source_ip` and `fail_count` >= 3.',
      },
      knowledgeCheck: {
        question: 'Which SQL clause filters grouped attack counts like `COUNT(*) >= 3`?',
        options: ['HAVING', 'WHERE', 'ORDER BY'],
        correctIndex: 0,
        explanation: '`HAVING` filters grouped aggregate results after `GROUP BY` runs.',
      },
      hints: [
        "Filter `WHERE status = 'FAILED'` first.",
        'Add `GROUP BY source_ip HAVING COUNT(*) >= 3`.',
      ],
      referenceSolution: `SELECT source_ip, COUNT(*) AS fail_count
FROM auth_logs
WHERE status = 'FAILED'
GROUP BY source_ip
HAVING COUNT(*) >= 3;`,
      starterCode: `SELECT source_ip, COUNT(*) AS fail_count
FROM auth_logs
-- Filter FAILED rows, GROUP BY source_ip, and use HAVING COUNT(*) >= 3`,
      sqlTables: {
        auth_logs: [
          { event_id: 1, username: 'admin', source_ip: '185.220.101.9', status: 'FAILED' },
          { event_id: 2, username: 'root', source_ip: '185.220.101.9', status: 'FAILED' },
          { event_id: 3, username: 'deploy', source_ip: '185.220.101.9', status: 'FAILED' },
          { event_id: 4, username: 'postgres', source_ip: '185.220.101.9', status: 'FAILED' },
          { event_id: 5, username: 'maya.lin', source_ip: '10.0.1.5', status: 'FAILED' },
          { event_id: 6, username: 'maya.lin', source_ip: '10.0.1.5', status: 'SUCCESS' },
        ],
      },
      sandboxTests: [
        {
          id: 't1',
          label: 'Flags only attacker IP 185.220.101.9',
          expression: 'rows.length === 1 && rows[0].source_ip === "185.220.101.9"',
          expectedDescription: 'Ignores single-typo IP 10.0.1.5',
        },
        {
          id: 't2',
          label: 'Computes fail_count === 4 accurately',
          expression: 'rows[0].fail_count === 4',
          expectedDescription: 'fail_count equals 4',
        },
      ],
    },

    {
      id: 'sec-m5',
      number: '05',
      title: 'Log Sanitization & IOC Extraction in Code',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'SOC automation scripts must extract **Indicators of Compromise (IOCs)** like IPv4 addresses while simultaneously **redacting sensitive Bearer tokens** before writing incident tickets.',
      keyConcepts: [
        'Extracting IPv4 addresses cleanly using bounded regex',
        'Scrubbing secrets (`Bearer ...`) so incident tickets never leak tokens',
        'Returning structured objects for downstream SOAR pipelines',
      ],
      architectureNote:
        'Never forward unredacted HTTP authorization headers into shared Slack or Jira security tickets.',
      deliverableTitle: 'Implement `parseAndRedactLog(rawLine)`',
      deliverablePrompt:
        'Write `parseAndRedactLog(rawLine)` returning `{ ips: string[], safeLog: string }` where `ips` lists all IPv4 addresses and `Bearer <token>` values are replaced with `Bearer [REDACTED]`.',
      acceptanceCriteria: [
        'Extracts all IPv4 addresses into `ips` array',
        'Replaces `Bearer <secret>` with `Bearer [REDACTED]`',
        'Handles logs with zero IPs cleanly without throwing',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 05 of 12 · IOC & Secret Scrubbing',
        diagram: {
          type: 'flow',
          title: 'Automated Log Redaction & IOC Pipeline',
          caption: 'Parse malicious IP indicators out while scrubbing any live auth tokens before ticket creation.',
          nodes: ['Raw HTTP Log', 'Extract IPv4 IOCs + Redact Bearer', 'Safe SOAR Ticket'],
        },
        sections: [
          {
            heading: 'Two Jobs in One Pass',
            explanation:
              'Match IPv4 addresses with `/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g` and sanitize `Authorization: Bearer ...` with `.replace(/Bearer\\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")`.',
            codeLanguage: 'javascript',
            codeSnippet: 'const ips = rawLine.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g) ?? [];\nconst safeLog = rawLine.replace(/Bearer\\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]");',
          },
        ],
        liveExample: {
          title: 'Live Example: Safe Ticket Parsing',
          description: 'Watch IP extraction and token scrubbing together.',
          code: 'function parseAndRedactLog(rawLine) {\n  const ips = rawLine.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g) ?? [];\n  const safeLog = rawLine.replace(/Bearer\\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]");\n  return { ips, safeLog };\n}',
          expectedOutput: 'Returns extracted IPs and redacted token string.',
        },
        commonMistake: {
          title: 'Calling `.match()` Without a Fallback `[]`',
          wrongWay: 'return { ips: rawLine.match(/.../g) }; // null if no IP!',
          rightWay: 'return { ips: rawLine.match(/.../g) ?? [], safeLog };',
          whyItHappens:
            'JavaScript `.match()` returns `null` on zero matches, which crashes `.length` downstream.',
        },
        tryItMission:
          'Complete `parseAndRedactLog(rawLine)` and test against logs with IPs and Bearer secrets.',
      },
      knowledgeCheck: {
        question: 'Why must automated SOC pipelines redact `Bearer <token>` strings before saving logs into ticketing systems?',
        options: [
          'Anyone reading the incident ticket could otherwise replay the live session token',
          'Redacting tokens compresses disk size by 90%',
          'Regex cannot match numbers unless Bearer is removed',
        ],
        correctIndex: 0,
        explanation: 'Unredacted tokens in support/SOC tickets create secondary credential leaks.',
      },
      hints: [
        'Use `rawLine.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g) ?? []`.',
        'Replace `/Bearer\\s+[A-Za-z0-9._-]+/gi` with `"Bearer [REDACTED]"`.',
      ],
      referenceSolution: `function parseAndRedactLog(rawLine) {
  const ips = rawLine.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g) ?? [];
  const safeLog = rawLine.replace(/Bearer\\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]");
  return { ips, safeLog };
}`,
      starterCode: `function parseAndRedactLog(rawLine) {
  // TODO: Extract IPv4 matches and redact Bearer tokens
  return { ips: [], safeLog: rawLine };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Extracts IPv4 IOCs and redacts Bearer token',
          expression: '(() => { const r = parseAndRedactLog("DENY src=192.168.10.44 auth=Bearer tok_secret_991"); return r.ips[0] === "192.168.10.44" && !r.safeLog.includes("tok_secret_991") && r.safeLog.includes("Bearer [REDACTED]"); })()',
          expectedDescription: 'Extracts 192.168.10.44 and redacts tok_secret_991',
        },
        {
          id: 't2',
          label: 'Returns empty array when no IP exists',
          expression: '(() => { const r = parseAndRedactLog("healthcheck ok"); return Array.isArray(r.ips) && r.ips.length === 0; })()',
          expectedDescription: 'Graceful empty array fallback',
        },
      ],
    },

    {
      id: 'sec-m6',
      number: '06',
      title: 'Firewall ACL & Dangerous Port Guardrails',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Misconfigured security groups like exposing port 22 (SSH) or 23 (Telnet) to `0.0.0.0/0` invite instant automated scans. Write a deterministic firewall policy auditor `auditFirewallRule(rule)`.',
      keyConcepts: [
        'Flagging public CIDR `0.0.0.0/0` on sensitive admin ports (22, 23, 3389)',
        'Distinguishing public HTTPS (443) from dangerous open admin ports',
        'Fail-closed policy checks in infrastructure CI/CD',
      ],
      architectureNote:
        'Automated policy-as-code checks stop open `0.0.0.0/0` admin ports before Terraform ever applies them.',
      deliverableTitle: 'Build `auditFirewallRule(rule)` Policy Guard',
      deliverablePrompt:
        'Implement `auditFirewallRule(rule)` receiving `{ port, cidr, protocol }`. Return `"BLOCKED"` if `cidr === "0.0.0.0/0"` and `port` is `22`, `23`, `3389`, or `5432` (or if `port === 23` anywhere because Telnet is plaintext); otherwise return `"ALLOWED"`.',
      acceptanceCriteria: [
        'Blocks plaintext Telnet port 23 regardless of CIDR',
        'Blocks 0.0.0.0/0 exposure on ports 22, 3389, and 5432',
        'Permits public 443 HTTPS and internal scoped admin CIDRs',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 06 of 12 · Policy-as-Code Firewall Guard',
        diagram: {
          type: 'branch-decision',
          title: 'Firewall Security Group Check',
          caption: 'Reject plaintext protocols and world-readable admin ports before deployment.',
          nodes: ['Rule Input (port, cidr)', 'Plaintext 23 or 0.0.0.0/0 Admin?', 'BLOCKED vs ALLOWED'],
        },
        sections: [
          {
            heading: 'Why Telnet (23) and Open SSH/RDP (0.0.0.0/0) Fail Audits',
            explanation:
              'Telnet sends credentials in clear text—block port `23` unconditionally. Ports `22` (SSH), `3389` (RDP), and `5432` (Postgres) must never open to `0.0.0.0/0`; restrict them to corporate VPN/bastion CIDRs.',
          },
        ],
        liveExample: {
          title: 'Live Example: Checking Restricted Admin Ports',
          description: 'Use a clean list of sensitive ports.',
          code: 'const SENSITIVE = [22, 23, 3389, 5432];\nif (rule.port === 23) return "BLOCKED";\nif (rule.cidr === "0.0.0.0/0" && SENSITIVE.includes(rule.port)) return "BLOCKED";\nreturn "ALLOWED";',
          expectedOutput: 'Blocks insecure exposure while passing port 443.',
        },
        commonMistake: {
          title: 'Blocking Port 443 on `0.0.0.0/0`',
          wrongWay: 'if (rule.cidr === "0.0.0.0/0") return "BLOCKED";',
          rightWay: 'Allow public HTTPS (443) while blocking `0.0.0.0/0` on admin/DB ports.',
          whyItHappens:
            'Public web servers intentionally accept HTTPS traffic on port 443 from anywhere.',
        },
        tryItMission:
          'Implement `auditFirewallRule(rule)` cleanly and run the test suite.',
      },
      knowledgeCheck: {
        question: 'Why must port 23 (Telnet) always be blocked in modern production infrastructure?',
        options: [
          'Telnet transmits logins and commands unencrypted in plaintext',
          'Port 23 only runs over HTTPS',
          'Port 23 is reserved for DNS queries',
        ],
        correctIndex: 0,
        explanation: 'Plaintext network protocols expose credentials to any passive packet sniffer.',
      },
      hints: [
        'Return `"BLOCKED"` immediately if `rule.port === 23`.',
        'Check `rule.cidr === "0.0.0.0/0" && [22, 23, 3389, 5432].includes(rule.port)`.',
      ],
      referenceSolution: `function auditFirewallRule(rule) {
  if (rule.port === 23) return "BLOCKED";
  if (rule.cidr === "0.0.0.0/0" && [22, 23, 3389, 5432].includes(rule.port)) {
    return "BLOCKED";
  }
  return "ALLOWED";
}`,
      starterCode: `function auditFirewallRule(rule) {
  // TODO: Block port 23 always, and block 0.0.0.0/0 on 22, 23, 3389, 5432
  return "ALLOWED";
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Blocks open SSH 0.0.0.0/0 and Telnet 23',
          expression: 'auditFirewallRule({ port: 22, cidr: "0.0.0.0/0", protocol: "tcp" }) === "BLOCKED" && auditFirewallRule({ port: 23, cidr: "10.0.0.0/8", protocol: "tcp" }) === "BLOCKED"',
          expectedDescription: 'Flags world SSH and any Telnet',
        },
        {
          id: 't2',
          label: 'Permits public 443 and private bastion SSH',
          expression: 'auditFirewallRule({ port: 443, cidr: "0.0.0.0/0", protocol: "tcp" }) === "ALLOWED" && auditFirewallRule({ port: 22, cidr: "10.20.0.0/16", protocol: "tcp" }) === "ALLOWED"',
          expectedDescription: 'Allows HTTPS 443 and internal SSH',
        },
      ],
    },

    {
      id: 'sec-m7',
      number: '07',
      title: 'Correlating Alerts With Asset Criticality (SQL JOIN)',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'An alert on a disposable test VM is not equal to an alert on your production payment database. Join `alerts` with `assets` in SQL to isolate high-severity detections hitting `CRITICAL` hosts.',
      keyConcepts: [
        'Joining `alerts` to `assets` via `host_id`',
        'Prioritizing remediation by asset tier (`CRITICAL`)',
        'Sorting severity cleanly for SOC shift handoffs',
      ],
      architectureNote:
        'Threat context turns raw alert volume into ranked engineering priority.',
      deliverableTitle: 'Surface Critical-Host Security Alerts',
      deliverablePrompt:
        'Join `alerts` (`a`) with `assets` (`s`) on `a.host_id = s.host_id`. Return `a.alert_id, s.hostname, s.tier, a.rule_name` where `s.tier = \'CRITICAL\'`, ordered by `a.alert_id ASC`.',
      acceptanceCriteria: [
        'Joins `alerts` and `assets` accurately on `host_id`',
        'Filters strictly to `tier = \'CRITICAL\'`',
        'Projects all 4 requested fields cleanly',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 07 of 12 · Asset-Context Alert Correlation',
        diagram: {
          type: 'table-join',
          title: 'Joining Alerts With CMDB Asset Inventory',
          caption: 'Combine telemetry events with business criticality to prioritize the highest-risk endpoints.',
          nodes: ['alerts (host_id)', 'INNER JOIN assets', "WHERE tier = 'CRITICAL'"],
        },
        sections: [
          {
            heading: 'Prioritize by Crown-Jewel Assets',
            explanation:
              'Enriching alerts with asset inventory metadata ensures your team swarms the billing database before spending hours on an isolated sandbox server.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT a.alert_id, s.hostname, s.tier, a.rule_name\nFROM alerts a\nINNER JOIN assets s ON a.host_id = s.host_id\nWHERE s.tier = 'CRITICAL'\nORDER BY a.alert_id ASC;",
          },
        ],
        liveExample: {
          title: 'Live Example: Critical Host Alert Join',
          description: 'Correlate alerts against the `assets` inventory.',
          code: "SELECT a.alert_id, s.hostname, s.tier, a.rule_name\nFROM alerts a\nINNER JOIN assets s ON a.host_id = s.host_id\nWHERE s.tier = 'CRITICAL'\nORDER BY a.alert_id ASC;",
          expectedOutput: 'Surfaces alerts targeting prod-payments and auth-vault.',
        },
        commonMistake: {
          title: 'Joining Without Filtering Asset Tier',
          wrongWay: 'SELECT * FROM alerts a INNER JOIN assets s ON a.host_id = s.host_id;',
          rightWay: "Add `WHERE s.tier = 'CRITICAL'` to isolate crown-jewel threats.",
          whyItHappens:
            'Leaving staging/dev servers in the output buries high-stakes incidents.',
        },
        tryItMission:
          'Write the correlated `INNER JOIN` query for `CRITICAL` tier assets.',
      },
      knowledgeCheck: {
        question: 'Why do SOC teams enrich raw alerts by joining against an asset inventory table?',
        options: [
          'To prioritize alerts affecting crown-jewel production hosts over disposable dev VMs',
          'To slow down SQL query speed deliberately',
          'To bypass firewall rules',
        ],
        correctIndex: 0,
        explanation: 'Business criticality context tells analysts which host poses the largest blast radius.',
      },
      hints: [
        'Use `INNER JOIN assets s ON a.host_id = s.host_id`.',
        "Filter with `WHERE s.tier = 'CRITICAL' ORDER BY a.alert_id ASC`.",
      ],
      referenceSolution: `SELECT a.alert_id, s.hostname, s.tier, a.rule_name
FROM alerts a
INNER JOIN assets s ON a.host_id = s.host_id
WHERE s.tier = 'CRITICAL'
ORDER BY a.alert_id ASC;`,
      starterCode: `SELECT a.alert_id, s.hostname, s.tier, a.rule_name
FROM alerts a
-- INNER JOIN assets s ON a.host_id = s.host_id WHERE s.tier = 'CRITICAL'`,
      sqlTables: {
        alerts: [
          { alert_id: 501, host_id: 'h1', rule_name: 'Suspicious Sudo Shell' },
          { alert_id: 502, host_id: 'h2', rule_name: 'Port Scan Probe' },
          { alert_id: 503, host_id: 'h3', rule_name: 'Outbound C2 Beacon' },
        ],
        assets: [
          { host_id: 'h1', hostname: 'prod-payments-db', tier: 'CRITICAL' },
          { host_id: 'h2', hostname: 'dev-sandbox-04', tier: 'LOW' },
          { host_id: 'h3', hostname: 'auth-token-vault', tier: 'CRITICAL' },
        ],
      },
      sandboxTests: [
        {
          id: 't1',
          label: 'Returns strictly the 2 CRITICAL asset alerts',
          expression: 'rows.length === 2 && rows.every(r => r.tier === "CRITICAL")',
          expectedDescription: 'Excludes dev-sandbox-04',
        },
        {
          id: 't2',
          label: 'Includes expected hostnames ordered by alert_id',
          expression: 'rows[0].hostname === "prod-payments-db" && rows[1].hostname === "auth-token-vault"',
          expectedDescription: 'Matches alerts 501 and 503',
        },
      ],
    },

    {
      id: 'sec-m8',
      number: '08',
      title: 'Phishing URL & Typosquatting Risk Detector',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Phishing links disguise malicious hosts using raw IP addresses, non-HTTPS links, `@` credential tricks, or lookalike brand domains (`paypa1.com`, `apex-login-verify.xyz`). Build a heuristic risk scorer `scorePhishingUrl(url)`.',
      keyConcepts: [
        'Inspecting scheme (`http://` vs `https://`) and raw IP hosts',
        'Detecting `@` redirect tricks and suspicious `.xyz`/`.top` TLDs',
        'Returning explainable risk signals alongside score',
      ],
      architectureNote:
        'Explainable scoring lets users and analysts see *why* a link was flagged rather than trusting a black box.',
      deliverableTitle: 'Write `scorePhishingUrl(url)` Risk Scorer',
      deliverablePrompt:
        'Implement `scorePhishingUrl(url)` returning `{ score, flagged }`. Add `+40` if it starts with `http://`, `+35` if it contains `@` or a raw IPv4 host, and `+30` if it ends with `.xyz` or `.top` (or contains `paypa1` / `micros0ft`). Set `flagged = score >= 50`.',
      acceptanceCriteria: [
        'Flags plaintext HTTP + suspicious TLD / lookalike domains (`flagged: true`)',
        'Passes clean `https://portal.apexacademy.dev/login` (`flagged: false`)',
        'Detects `@` credential obfuscation and raw IP links cleanly',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 08 of 12 · Phishing Link Guard',
        diagram: {
          type: 'branch-decision',
          title: 'Multi-Signal URL Risk Evaluation',
          caption: 'Combine transport, host anomalies, and typosquat signals into a deterministic threshold.',
          nodes: ['Parse URL String', 'Sum Risk Signals', 'Flag if Score >= 50'],
        },
        sections: [
          {
            heading: 'Why Attackers Use `@` and Raw IPs',
            explanation:
              'In `https://apex.com@evil.xyz`, browsers treat everything before `@` as a username and navigate to `evil.xyz`. Heuristic detectors catch those deception patterns instantly.',
          },
        ],
        liveExample: {
          title: 'Live Example: Additive Phishing Heuristic',
          description: 'Sum risk signals cleanly.',
          code: 'let score = 0;\nconst lower = url.toLowerCase();\nif (lower.startsWith("http://")) score += 40;\nif (lower.includes("@") || /\\d+\\.\\d+\\.\\d+\\.\\d+/.test(lower)) score += 35;\nif (/\\.(xyz|top)(\\/|$)/.test(lower) || lower.includes("paypa1")) score += 30;\nreturn { score, flagged: score >= 50 };',
          expectedOutput: 'Catches deceptive phishing links accurately.',
        },
        commonMistake: {
          title: 'Case-Sensitive String Matching',
          wrongWay: 'url.includes("paypa1") // misses "PAYPA1.com"',
          rightWay: 'const lower = url.toLowerCase();',
          whyItHappens:
            'Mixed-case attacker domains slip right past unnormalized checks.',
        },
        tryItMission:
          'Complete `scorePhishingUrl(url)` and verify against both phishing and safe links.',
      },
      knowledgeCheck: {
        question: 'In the URL `https://company.com@198.51.100.7/login`, which server does the browser actually connect to?',
        options: [
          '198.51.100.7',
          'company.com',
          'Both servers simultaneously',
        ],
        correctIndex: 0,
        explanation: 'Text before `@` in a URL authority is treated as userinfo, routing the request to the host after `@`.',
      },
      hints: [
        'Lowercase the URL string first.',
        'Check `startsWith("http://")`, `@` or IPv4 regex, and `.xyz` / `.top` / `paypa1` / `micros0ft`.',
      ],
      referenceSolution: `function scorePhishingUrl(url) {
  let score = 0;
  const lower = url.toLowerCase();
  if (lower.startsWith("http://")) score += 40;
  if (lower.includes("@") || /\\d+\\.\\d+\\.\\d+\\.\\d+/.test(lower)) score += 35;
  if (/\\.(xyz|top)(\\/|$)/.test(lower) || lower.includes("paypa1") || lower.includes("micros0ft")) score += 30;
  return { score, flagged: score >= 50 };
}`,
      starterCode: `function scorePhishingUrl(url) {
  let score = 0;
  // TODO: Add heuristic checks for http://, @ or raw IP, and .xyz/.top/typosquats
  return { score, flagged: score >= 50 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Flags lookalike HTTP phishing URL',
          expression: 'scorePhishingUrl("http://paypa1-verify.xyz/auth").flagged === true && scorePhishingUrl("https://apex.com@198.51.100.2/login").score >= 35',
          expectedDescription: 'Flags deceptive phishing URLs',
        },
        {
          id: 't2',
          label: 'Passes legitimate HTTPS portal URL',
          expression: 'scorePhishingUrl("https://portal.apexacademy.dev/dashboard").flagged === false',
          expectedDescription: 'Zero false positive on legitimate HTTPS domain',
        },
      ],
    },

    {
      id: 'sec-m9',
      number: '09',
      title: 'Password Policy & Entropy Validator in Python',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'python',
      lessonSummary:
        'Short passwords fall to offline GPU cracking in seconds. Write a Python validator `is_strong_password(pwd)` enforcing minimum length >= 12, mixed character classes, and common leaked password rejection.',
      keyConcepts: [
        'Why length >= 12 beats arbitrary special-character gymnastics on 8-char passwords',
        'Checking digits, uppercase, and lowercase diversity cleanly in Python',
        'Blocking common leaked passphrases',
      ],
      architectureNote:
        'NIST SP 800-63B prioritizes password length and banned breach lists over forced 90-day rotations.',
      deliverableTitle: 'Write `is_strong_password(pwd)` in Python',
      deliverablePrompt:
        'Implement `is_strong_password(pwd)` returning `True` only when `len(pwd) >= 12`, it contains at least one digit, one uppercase letter, one lowercase letter, and `pwd.lower()` does not contain `"password"` or `"qwerty"`.',
      acceptanceCriteria: [
        'Rejects passwords shorter than 12 characters',
        'Rejects breached strings like `"Password12345"`',
        'Accepts valid 12+ char mixed-class passphrases',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 09 of 12 · Credential Strength Gate',
        diagram: {
          type: 'branch-decision',
          title: 'NIST-Aligned Password Screening',
          caption: 'Enforce >= 12 length, mixed character classes, and breach-dictionary rejection.',
          nodes: ['Length >= 12?', 'Upper + Lower + Digit?', 'Not in Breach List -> True'],
        },
        sections: [
          {
            heading: 'Length Multiplier',
            explanation:
              'Each extra character multiplies cracking search space exponentially. Combining `len(pwd) >= 12` with mixed classes and a blocklist keeps accounts resilient.',
            codeLanguage: 'python',
            codeSnippet: 'has_digit = any(ch.isdigit() for ch in pwd)\nhas_upper = any(ch.isupper() for ch in pwd)\nhas_lower = any(ch.islower() for ch in pwd)',
          },
        ],
        liveExample: {
          title: 'Live Example: Python Character Class Checks',
          description: 'Inspect character flags cleanly with Python loops.',
          code: 'def is_strong_password(pwd):\n    if len(pwd) < 12:\n        return False\n    low = pwd.lower()\n    if "password" in low or "qwerty" in low:\n        return False\n    has_digit = False\n    has_upper = False\n    has_lower = False\n    for ch in pwd:\n        if ch >= "0" and ch <= "9":\n            has_digit = True\n        elif ch >= "A" and ch <= "Z":\n            has_upper = True\n        elif ch >= "a" and ch <= "z":\n            has_lower = True\n    return has_digit and has_upper and has_lower',
          expectedOutput: 'Returns True for strong passphrases and False for weak/leaked ones.',
        },
        commonMistake: {
          title: 'Allowing `"Password12345!"` Just Because It Has 14 Chars',
          wrongWay: 'Only checking length >= 12 without breach substring checks.',
          rightWay: 'Block `"password"` and `"qwerty"` substrings regardless of length.',
          whyItHappens:
            'Predictable leaked words are always the first dictionary entries attackers try.',
        },
        tryItMission:
          'Implement `is_strong_password(pwd)` in Python and pass all tests.',
      },
      knowledgeCheck: {
        question: 'According to modern NIST credential guidance, which factor increases password cracking resistance the most?',
        options: [
          'Passphrase length (>= 12+ characters) paired with breached-password screening',
          'Forcing 8-character passwords to rotate every 30 days',
          'Storing passwords in plaintext for faster comparison',
        ],
        correctIndex: 0,
        explanation: 'Long passphrases combined with blocklists dramatically outperform short frequent rotations.',
      },
      hints: [
        'Check `len(pwd) >= 12` and `"password" not in pwd.lower()` and `"qwerty" not in pwd.lower()`.',
        'Loop through characters checking `"0" <= ch <= "9"`, `"A" <= ch <= "Z"`, and `"a" <= ch <= "z"`.',
      ],
      referenceSolution: `def is_strong_password(pwd):
    if len(pwd) < 12:
        return False
    low = pwd.lower()
    if "password" in low or "qwerty" in low:
        return False
    has_digit = False
    has_upper = False
    has_lower = False
    for ch in pwd:
        if ch >= "0" and ch <= "9":
            has_digit = True
        elif ch >= "A" and ch <= "Z":
            has_upper = True
        elif ch >= "a" and ch <= "z":
            has_lower = True
    return has_digit and has_upper and has_lower`,
      starterCode: `def is_strong_password(pwd):
    # TODO: Check length >= 12, breach substrings, digit, upper, and lower
    return False`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Accepts valid 12+ char mixed passphrase',
          expression: 'is_strong_password("CedarRiver94North") == True',
          expectedDescription: 'CedarRiver94North passes all checks',
        },
        {
          id: 't2',
          label: 'Rejects short or leaked passwords',
          expression: 'is_strong_password("Short9A") == False and is_strong_password("Password12345") == False',
          expectedDescription: 'Rejects <12 chars and leaked words',
        },
      ],
    },

    {
      id: 'sec-m10',
      number: '10',
      title: 'CVSS Vulnerability Triage & Patch SLA Scorer',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Patch teams cannot fix 400 CVEs at once. Combine base CVSS score with real-world exploitability (`kevActive` + `internetExposed`) in `prioritizePatch(cvss, kevActive, internetExposed)` to assign crisp `P0`–`P3` SLAs.',
      keyConcepts: [
        'Elevating Known Exploited Vulnerabilities (CISA KEV) immediately',
        'Weighting internet-facing exposure above isolated internal hosts',
        'Assigning deterministic remediation SLAs (`24h`, `7d`, `30d`, `90d`)',
      ],
      architectureNote:
        'Context-aware vulnerability scoring cuts emergency patching noise by focusing on actively exploited perimeter bugs first.',
      deliverableTitle: 'Build `prioritizePatch(...)` Vulnerability Router',
      deliverablePrompt:
        'Return `{ priority, slaHours }`: `"P0"` / `24` if `(kevActive && internetExposed)` or `cvss >= 9.0`; `"P1"` / `168` if `kevActive` or `(cvss >= 7.0 && internetExposed)`; `"P2"` / `720` if `cvss >= 4.0`; else `"P3"` / `2160`.',
      acceptanceCriteria: [
        'Escalates internet-exposed KEV or CVSS >= 9.0 to P0 (24h)',
        'Routes active KEV internal or high exposed bugs to P1 (168h)',
        'Assigns P2 (720h) and P3 (2160h) accurately',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 10 of 12 · Vulnerability SLA Router',
        diagram: {
          type: 'branch-decision',
          title: 'Context-Aware Patch Prioritization',
          caption: 'Pair CVSS severity with active exploitation and exposure to schedule patches cleanly.',
          nodes: ['CVSS + KEV + Exposure', 'Check P0 -> P1 -> P2 -> P3', 'Emit Priority & SLA Hours'],
        },
        sections: [
          {
            heading: 'Why CVSS Alone Misleads Teams',
            explanation:
              'A 7.5 vulnerability actively exploited in the wild on your login gateway poses far higher urgency than an unexploited 8.2 inside an offline lab.',
          },
        ],
        liveExample: {
          title: 'Live Example: Deterministic SLA Routing',
          description: 'Evaluate highest-urgency conditions first.',
          code: 'if ((kevActive && internetExposed) || cvss >= 9.0) return { priority: "P0", slaHours: 24 };',
          expectedOutput: 'Routes critical active threats to 24-hour SLA.',
        },
        commonMistake: {
          title: 'Checking `cvss >= 4.0` Before `cvss >= 9.0`',
          wrongWay: 'if (cvss >= 4.0) return P2; // traps 9.8 criticals as P2!',
          rightWay: 'Always check P0 first, then P1, then P2, then fallback P3.',
          whyItHappens:
            'Ordering broader lower-threshold branches first swallows critical matches.',
        },
        tryItMission:
          'Implement `prioritizePatch` cleanly from P0 down to P3.',
      },
      knowledgeCheck: {
        question: 'Why does an active CISA KEV vulnerability on an internet-exposed server trigger a P0 24-hour SLA?',
        options: [
          'Attackers are already actively exploiting it in the wild and can reach it directly',
          'It only affects offline printers',
          'It resets user browser themes',
        ],
        correctIndex: 0,
        explanation: 'Active in-the-wild exploitation combined with public reachability represents immediate breach risk.',
      },
      hints: [
        'Check P0 first: `(kevActive && internetExposed) || cvss >= 9.0`.',
        'Check P1 next: `kevActive || (cvss >= 7.0 && internetExposed)`.',
      ],
      referenceSolution: `function prioritizePatch(cvss, kevActive, internetExposed) {
  if ((kevActive && internetExposed) || cvss >= 9.0) {
    return { priority: "P0", slaHours: 24 };
  }
  if (kevActive || (cvss >= 7.0 && internetExposed)) {
    return { priority: "P1", slaHours: 168 };
  }
  if (cvss >= 4.0) {
    return { priority: "P2", slaHours: 720 };
  }
  return { priority: "P3", slaHours: 2160 };
}`,
      starterCode: `function prioritizePatch(cvss, kevActive, internetExposed) {
  // TODO: Return { priority, slaHours } for P0, P1, P2, P3
  return { priority: "P3", slaHours: 2160 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Routes active exposed KEV and CVSS 9.4 to P0 (24h)',
          expression: 'prioritizePatch(7.5, true, true).priority === "P0" && prioritizePatch(9.4, false, false).slaHours === 24',
          expectedDescription: 'P0 returns 24h SLA',
        },
        {
          id: 't2',
          label: 'Routes P1, P2, and P3 tiers accurately',
          expression: 'prioritizePatch(7.8, false, true).priority === "P1" && prioritizePatch(5.5, false, false).priority === "P2" && prioritizePatch(2.1, false, false).priority === "P3"',
          expectedDescription: 'P1, P2, and P3 match thresholds',
        },
      ],
    },

    {
      id: 'sec-m11',
      number: '11',
      title: 'Incident Containment & Forensics Runbook',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'deliverable',
      lessonSummary:
        'When a production Linux web node starts beaconing to a C2 server, panicking and wiping the disk destroys forensic evidence. Sequence **network isolation**, **volatile memory/log capture**, **credential rotation**, and **clean re-imaging**.',
      keyConcepts: [
        'Isolating network egress before wiping memory/logs',
        'Preserving volatile forensic artifacts for root-cause proof',
        'Rotating every secret the compromised host could read',
      ],
      architectureNote:
        'Contain first, preserve evidence second, eradicate cleanly from known-good images third.',
      deliverableTitle: 'Author a Live C2 Containment Sequence',
      deliverablePrompt:
        'Your `api-edge-02` host triggers an outbound C2 beacon alert. Select the safest isolation move and write the credential rotation & evidence preservation steps.',
      acceptanceCriteria: [
        'Isolates host at network/security-group level rather than hard-wiping disk immediately',
        'Preserves process/memory/SIEM logs before rebuild',
        'Rotates host IAM keys and secrets',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 11 of 12 · Containment & Forensics Order',
        diagram: {
          type: 'flow',
          title: 'NIST Incident Response Lifecycle',
          caption: 'Contain blast radius via network isolation while preserving forensic evidence for post-incident review.',
          nodes: ['Isolate Network Egress', 'Capture Memory & Logs', 'Rotate Secrets & Re-Image'],
        },
        sections: [
          {
            heading: 'Isolate Without Destroying Evidence',
            explanation:
              'Applying a quarantine security group cuts attacker command-and-control instantly while letting forensic responders snapshot RAM, running processes, and bash/auth logs.',
          },
        ],
        liveExample: {
          title: 'Live Example: Quarantine Checklist',
          description: 'Clean 3-step live containment.',
          code: '1. Attach quarantine security group (deny all outbound/inbound except forensics jump host).\n2. Snapshot disk and capture live process/network sockets.\n3. Rotate all IAM roles and DB secrets accessible to api-edge-02 before terminating and rebuilding.',
          expectedOutput: 'Stops attack cleanly without losing root-cause proof.',
        },
        commonMistake: {
          title: 'Deleting the VM Immediately',
          wrongWay: '"Terminate the infected server right now so we never see how they got in!"',
          rightWay: '"Quarantine network traffic, snapshot logs/disk, rotate exposed secrets, then rebuild cleanly."',
          whyItHappens:
            'Rebuilding without finding the entry vector lets the attacker walk right back into the fresh server.',
        },
        tryItMission:
          'Select the proper quarantine action and outline your evidence + secret rotation steps.',
      },
      knowledgeCheck: {
        question: 'Why should responders quarantine an infected server on the network before terminating it?',
        options: [
          'Quarantine cuts attacker C2 traffic immediately while preserving forensic logs and root-cause clues',
          'Terminating a VM automatically patches every other server in the VPC',
          'Network quarantine prevents MFA prompts',
        ],
        correctIndex: 0,
        explanation: 'Network quarantine stops damage without erasing the forensic evidence needed to close the entry hole.',
      },
      hints: [
        'Choose network quarantine + forensic snapshot before rebuild.',
        'Mention `rotate` or `snapshot` / `logs` in your forensics step.',
      ],
      referenceSolution: `1. First Move: Attach a quarantine security group to cut C2 egress while keeping the host alive for forensic capture
2. Rotation & Forensics: Snapshot volatile logs and disk before rebuild, then rotate all IAM tokens and database secrets accessible by api-edge-02.`,
      deliverableFields: [
        {
          id: 'first_move',
          label: 'Immediate First Containment Move',
          placeholder: 'Select containment step',
          type: 'select',
          options: [
            'Attach a quarantine security group to cut C2 egress while keeping forensic logs intact',
            'Immediately delete the VM and leave database passwords unchanged',
            'Email the suspected attacker asking them to stop',
          ],
          helperText: 'Pick the NIST-aligned containment action.',
          validationRule: {
            exactOption: 'Attach a quarantine security group to cut C2 egress while keeping forensic logs intact',
            errorMessage: 'Quarantine egress first without wiping forensic evidence.',
          },
        },
        {
          id: 'forensics_rotation',
          label: 'Evidence Capture & Secret Rotation Plan',
          placeholder: 'Detail capturing logs/snapshots and rotating exposed IAM/DB secrets...',
          type: 'textarea',
          helperText: 'Mention `rotate` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['rotate'], errorMessage: 'Include rotating exposed IAM/database secrets.' },
        },
      ],
    },

    {
      id: 'sec-m12',
      number: '12',
      title: 'Final project: SOC Threat Detection & Incident Playbook',
      durationMinutes: 180,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'rubric',
      lessonSummary:
        'Synthesize your entire 12-lesson defense system into an executive-ready **SOC Threat Detection & Incident Response Playbook** covering Zero-Trust controls, SQL SIEM correlation, automated guardrails, and containment SLAs.',
      keyConcepts: [
        'Integrating preventive controls (MFA, least privilege, firewall guards) with detective SIEM SQL rules',
        'Securing pipelines against IOC leakage and phishing vectors',
        'Operationalizing P0–P3 CVSS SLAs and quarantine-first containment',
      ],
      architectureNote:
        'A defensible security program pairs prevention, high-signal SQL detections, and calm rehearsed incident response.',
      deliverableTitle: 'Submit Your SOC Defense Capstone Brief',
      deliverablePrompt:
        'Write a comprehensive SOC Defense Architecture Brief connecting Identity/Zero-Trust, SIEM SQL detections, code guardrails (firewall/phishing/passwords), and P0–P3 containment runbooks.',
      acceptanceCriteria: [
        'Covers Preventive Zero-Trust MFA/RBAC and firewall ACL controls',
        'Details SQL SIEM detections (`GROUP BY`/`HAVING` + asset `JOIN`)',
        'Documents phishing, IOC redaction, and password entropy automation',
        'Defines P0–P3 CVSS SLAs and quarantine-first containment steps',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 12 of 12 · Complete SOC Defense System',
        diagram: {
          type: 'capstone-assembly',
          title: 'End-to-End SOC Architecture',
          caption: 'Identity + ACL Prevention -> SQL/Code Detections -> Quarantine & SLA Containment.',
          nodes: ['Zero-Trust & ACL Prevention', 'SQL SIEM & Code Detectors', 'P0 Containment & Rotation'],
        },
        sections: [
          {
            heading: 'Defense in Depth',
            explanation:
              'Connect all 11 building blocks clearly: least-privilege MFA identity stops easy entry, SIEM SQL queries + IOC redaction detect intrusions fast, and CVSS P0–P3 SLAs + quarantine playbooks bound any breach.',
          },
        ],
        liveExample: {
          title: 'Live Example: Structured SOC Capstone Summary',
          description: 'Address all 4 rubric sections cleanly.',
          code: '1. Identity & Prevention: Named RBAC, FIDO2 MFA, and automated firewall ACL blocking 0.0.0.0/0 admin ports.\n2. SIEM SQL Detections: Filter FAILED logins, threshold brute-force IPs via HAVING, and JOIN against CRITICAL assets.\n3. Automation Guardrails: Redact Bearer tokens in IOC logs, score phishing URLs, and enforce 12+ char password entropy.\n4. Containment & SLAs: Prioritize active KEV/CVSS P0 bugs within 24h and quarantine compromised hosts before rotating secrets.',
          expectedOutput: 'Declares 95+ on the structured self-check against the published rubric.',
        },
        commonMistake: {
          title: 'Writing Only Generic Advice Without Concrete Rules',
          wrongWay: '"We will stay safe by being careful with hackers."',
          rightWay: 'Name concrete controls (`MFA`, `HAVING`, `JOIN`, `firewall`, `quarantine`, `rotate`, `CVSS`).',
          whyItHappens:
            'Hiring panels evaluate specificity and operational depth.',
        },
        tryItMission:
          'Draft your complete SOC Defense Capstone Brief covering all 4 criteria.',
      },
      hints: [
        'Include `mfa`, `rbac`, and `firewall` in your prevention section.',
        'Mention `sql`, `having`, `join`, `redacted` or `phishing`, and `quarantine` + `rotate` + `cvss`.',
      ],
      referenceSolution: `1. Identity & Perimeter Prevention: Our SOC enforces Zero-Trust least privilege with named RBAC roles, phishing-resistant MFA, and automated firewall ACL checks blocking plaintext port 23 and 0.0.0.0/0 admin ports (22, 3389, 5432).
2. SIEM SQL Detections: We filter auth_logs for FAILED events, isolate brute-force IPs with GROUP BY source_ip HAVING COUNT(*) >= 3, and INNER JOIN alerts against assets to prioritize CRITICAL tier hosts immediately.
3. Code Automation Guardrails: Incident pipelines extract IPv4 IOCs while scrubbing Bearer secrets to [REDACTED], score phishing URLs for http/@/typosquat signals, and require 12+ character mixed password entropy.
4. Patch SLAs & Incident Containment: Vulnerabilities route via CVSS and CISA KEV urgency into P0 (24h) through P3 SLAs. On active C2 alerts, responders apply a network quarantine security group, snapshot forensic logs, rotate all IAM/DB secrets, and rebuild cleanly.`,
      knowledgeCheck: {
        question: 'You confirm a compromised host. What is the correct containment order?',
        options: ['Isolate the host while preserving evidence, then eradicate from known-good sources', 'Wipe the host immediately to stop spread', 'Email the attacker a warning first'],
        correctIndex: 0,
        explanation: 'Contain first, preserve evidence second, eradicate cleanly third.',
      },
      rubricCriteria: [
        {
          id: 'r1',
          criterion: 'Zero-Trust Identity & Firewall Prevention',
          weight: 25,
          targetDescription: 'Covers named RBAC, MFA, and automated blocking of dangerous firewall ports',
          requiredKeywordHints: ['mfa', 'rbac', 'firewall'],
          minWordCount: 15,
        },
        {
          id: 'r2',
          criterion: 'SQL SIEM Detection & Asset Correlation',
          weight: 25,
          targetDescription: 'Details brute-force HAVING thresholds and asset-tier JOIN enrichment',
          requiredKeywordHints: ['sql', 'having', 'join'],
          minWordCount: 15,
        },
        {
          id: 'r3',
          criterion: 'Automated IOC Scrubbing, Phishing & Credential Checks',
          weight: 25,
          targetDescription: 'Explains Bearer token redaction, URL heuristics, and 12+ char password entropy',
          requiredKeywordHints: ['ioc', 'phishing', 'password'],
          minWordCount: 15,
        },
        {
          id: 'r4',
          criterion: 'CVSS Patch SLAs & Quarantine-First Incident Response',
          weight: 25,
          targetDescription: 'Establishes P0–P3 SLAs, network quarantine, forensic snapshots, and secret rotation',
          requiredKeywordHints: ['cvss', 'quarantine', 'rotate'],
          minWordCount: 15,
        },
      ],
    },
  ],
};
