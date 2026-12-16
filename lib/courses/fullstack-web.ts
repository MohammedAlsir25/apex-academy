import type { Course } from '../curriculum-types';

export const FULLSTACK_WEB_COURSE: Course = {
  id: 'fullstack-web-typescript',
  slug: 'fullstack-web-typescript',
  track: 'Engineering, AI & Automation',
  level: 'Intermediate',
  title: 'Full-Stack Web & TypeScript',
  subtitle:
    'Start from clean typed UI state and immutable array transforms, then build REST API validation, cursor pagination, SQL relational queries, RBAC authorization guards, sliding-window rate limiters, idempotent webhooks, and a Full-Stack SaaS API Final project.',
  instructor: {
    name: 'Apex Academic Board',
    role: 'Curriculum Review Council',
    organization: 'Apex Academy',
  },
  thumbnailKey: 'software-ai',
  primaryMode: 'sandbox',
  primaryRuntime: 'js',
  capstoneTitle: 'Task & Billing API Code Pack (learning project, not production SaaS)',
  capstoneSummary:
    'Combine immutable client state, search/filter pipelines, strict payload validation, SQL multi-table joins, RBAC ownership enforcement, rate limiting, and idempotent webhooks into a production-ready web stack.',
  capstoneDeliverables: [
    'Immutable typed UI state reducers, search filtering, and stable pagination envelopes',
    'REST API contract modeling, strict input validators, and SQL relational account queries',
    'RBAC/IDOR security guards, sliding-window rate limiters, and idempotent webhook handlers',
    'Core Web Vitals & Full-Stack Architecture Final project assessed by structured self-check against the published rubric',
  ],
  outcomes: [
    'Write bug-free immutable state updates, filters, and pagination envelopes in JS/TS',
    'Model RESTful API contracts with proper HTTP status codes and schema validation',
    'Query relational user and billing records cleanly via SQL JOINs',
    'Protect backends against IDOR leaks, brute-force spikes, and duplicate webhooks',
  ],
  modules: [
    {
      id: 'web-m1',
      number: '01',
      title: 'Typed State Modeling & Safe Normalization',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Great full-stack apps start with clean, predictable data shapes—not messy ad-hoc objects. Normalize user input cleanly into a strict model (`id`, trimmed `title`, `priority`, and `completed` boolean) before saving or rendering.',
      keyConcepts: [
        'Trimming and defaulting optional UI inputs into deterministic shapes',
        'Separating view state from raw form strings',
        'Validating empty strings early',
      ],
      architectureNote:
        'Normalizing at the boundary keeps every downstream component and API handler simple and bug-free.',
      deliverableTitle: 'Implement `createTaskModel(id, rawTitle, priority)`',
      deliverablePrompt:
        'Write `createTaskModel(id, rawTitle, priority)` trimming `rawTitle`, defaulting `priority` to `"medium"` when missing/empty, setting `completed: false`, and throwing an Error (or returning `null`) if trimmed title is empty.',
      acceptanceCriteria: [
        'Trims whitespace around `rawTitle` cleanly',
        'Returns `null` when title is blank after trimming',
        'Defaults `priority` to `"medium"` and `completed` to `false`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 01 of 12 · Clean State Contracts',
        diagram: {
          type: 'flow',
          title: 'Boundary Normalization Pattern',
          caption: 'Clean untrusted whitespace and missing defaults once at creation time.',
          nodes: ['Raw Form Input', 'Trim & Validate', 'Clean Typed State Object'],
        },
        sections: [
          {
            heading: 'Normalize Once, Trust Everywhere',
            explanation:
              'Never let `"   "` blank tasks sneak into state or force 10 UI components to call `.trim()`. Return `null` on empty titles and enforce clean defaults (`priority || "medium"`).',
            codeLanguage: 'javascript',
            codeSnippet: 'const title = String(rawTitle ?? "").trim();\nif (!title) return null;\nreturn { id, title, priority: priority || "medium", completed: false };',
          },
        ],
        liveExample: {
          title: 'Live Example: Task Constructor',
          description: 'Normalize input cleanly.',
          code: 'function createTaskModel(id, rawTitle, priority) {\n  const title = String(rawTitle ?? "").trim();\n  if (!title) return null;\n  return { id, title, priority: priority || "medium", completed: false };\n}',
          expectedOutput: 'Clean object or null on empty input.',
        },
        commonMistake: {
          title: 'Forgetting to Trim Whitespace Before Empty Checks',
          wrongWay: 'if (!rawTitle) return null; // "   " passes!',
          rightWay: 'const title = String(rawTitle ?? "").trim(); if (!title) return null;',
          whyItHappens:
            'Spaces-only strings are truthy in JavaScript unless trimmed first.',
        },
        tryItMission:
          'Complete `createTaskModel` and verify both valid and blank inputs.',
      },
      knowledgeCheck: {
        question: 'Why should UI/API boundaries trim strings and apply field defaults at creation time?',
        options: [
          'So downstream components and DB queries can rely on consistent non-blank data shapes',
          'Because JSON does not support spaces inside strings',
          'To avoid using HTTPS',
        ],
        correctIndex: 0,
        explanation: 'Validating and normalizing at the edge eliminates defensive repetition everywhere else.',
      },
      hints: [
        'Use `String(rawTitle ?? "").trim()`.',
        'Return `null` if `!title`; otherwise return `{ id, title, priority: priority || "medium", completed: false }`.',
      ],
      referenceSolution: `function createTaskModel(id, rawTitle, priority) {
  const title = String(rawTitle ?? "").trim();
  if (!title) return null;
  return {
    id,
    title,
    priority: priority || "medium",
    completed: false,
  };
}`,
      starterCode: `function createTaskModel(id, rawTitle, priority) {
  // TODO: Trim title, return null if blank, default priority to "medium"
  return null;
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Trims title and sets clean defaults',
          expression: '(() => { const t = createTaskModel("t1", "  Ship API  "); return t && t.title === "Ship API" && t.priority === "medium" && t.completed === false; })()',
          expectedDescription: 'Produces trimmed model with medium priority',
        },
        {
          id: 't2',
          label: 'Rejects blank or whitespace-only titles',
          expression: 'createTaskModel("t2", "   ", "high") === null',
          expectedDescription: 'Returns null on whitespace input',
        },
      ],
    },

    {
      id: 'web-m2',
      number: '02',
      title: 'Immutable React-Ready State Updates',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'React skips re-renders—or introduces subtle stale-UI bugs—when you mutate arrays or objects in place. Write pure **immutable updates** using `.map()` and object spread (`{ ...item }`).',
      keyConcepts: [
        'Updating one item by ID via `.map()` without mutating original references',
        'Why React/Redux rely on reference inequality to detect changes',
        'Preserving untouched sibling elements cleanly',
      ],
      architectureNote:
        'Immutable transforms make undo stacks, React memoization, and bug reproduction effortless.',
      deliverableTitle: 'Write `toggleTaskCompleted(tasks, targetId)`',
      deliverablePrompt:
        'Implement `toggleTaskCompleted(tasks, targetId)` returning a new array where only the task matching `targetId` flips `!task.completed`, leaving original `tasks` and original task objects completely unmutated.',
      acceptanceCriteria: [
        'Flips `completed` boolean strictly on matching `targetId`',
        'Does not mutate the input array or item objects in place',
        'Leaves non-matching tasks untouched',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 02 of 12 · Pure Immutable Updates',
        diagram: {
          type: 'flow',
          title: 'Immutable State Transition',
          caption: 'Return a fresh array reference and fresh updated item while preserving siblings.',
          nodes: ['Original Tasks', '.map() Target Match', 'New Array + Cloned Item'],
        },
        sections: [
          {
            heading: 'Map + Object Spread',
            explanation:
              '`tasks.map(t => t.id === targetId ? { ...t, completed: !t.completed } : t)` creates a new array and a new toggled object without touching the old snapshot.',
          },
        ],
        liveExample: {
          title: 'Live Example: Immutable Toggle',
          description: 'Safe React state updater.',
          code: 'function toggleTaskCompleted(tasks, targetId) {\n  return tasks.map((t) =>\n    t.id === targetId ? { ...t, completed: !t.completed } : t\n  );\n}',
          expectedOutput: 'Original snapshot stays unchanged.',
        },
        commonMistake: {
          title: 'Mutating Found Item Directly',
          wrongWay: 'const item = tasks.find(t => t.id === id); item.completed = !item.completed; return tasks;',
          rightWay: 'Return a new array via `.map()` and `{ ...t, completed: !t.completed }`.',
          whyItHappens:
            'In-place mutation keeps the exact same array reference, so React skips re-rendering.',
        },
        tryItMission:
          'Implement `toggleTaskCompleted` without mutating any original objects.',
      },
      knowledgeCheck: {
        question: 'Why does mutating `tasks[0].completed = true` and passing `tasks` back to `setState(tasks)` break React updates?',
        options: [
          'React compares array references with `Object.is`, sees the same reference, and skips rendering',
          'JavaScript arrays cannot hold booleans',
          'Spread syntax only works on numbers',
        ],
        correctIndex: 0,
        explanation: 'React detects changes via reference equality (`prev !== next`), requiring new array/object references.',
      },
      hints: [
        'Use `tasks.map((t) => t.id === targetId ? { ...t, completed: !t.completed } : t)`.',
      ],
      referenceSolution: `function toggleTaskCompleted(tasks, targetId) {
  return tasks.map((t) =>
    t.id === targetId ? { ...t, completed: !t.completed } : t
  );
}`,
      starterCode: `function toggleTaskCompleted(tasks, targetId) {
  // TODO: Return a fresh array toggling targetId immutably
  return tasks;
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Toggles target item without mutating input snapshot',
          expression: '(() => { const orig = [{ id: "1", completed: false }, { id: "2", completed: false }]; const next = toggleTaskCompleted(orig, "1"); return next !== orig && next[0].completed === true && orig[0].completed === false && next[1].completed === false; })()',
          expectedDescription: 'Updates clone while keeping orig[0].completed === false',
        },
      ],
    },

    {
      id: 'web-m3',
      number: '03',
      title: 'Search, Status Filtering & Priority Sorting',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Users expect live catalog search, status tabs, and priority ordering to compose cleanly. Build `queryTasks(tasks, statusFilter, searchTerm)` supporting `"all"`, `"open"`, and `"done"` filters plus case-insensitive search.',
      keyConcepts: [
        'Composing status filter + trimmed case-insensitive substring query',
        'Sorting high-priority tasks ahead of medium and low',
        'Handling empty search strings seamlessly',
      ],
      architectureNote:
        'Derive filtered views purely during render/query instead of storing duplicate filtered arrays in state.',
      deliverableTitle: 'Write `queryTasks(tasks, statusFilter, searchTerm)`',
      deliverablePrompt:
        'Filter `tasks` by `statusFilter` (`"all"`, `"open"` where `!completed`, `"done"` where `completed`) and case-insensitive `searchTerm` inside `title`. Sort remaining tasks by priority order (`high` -> `medium` -> `low`).',
      acceptanceCriteria: [
        'Filters accurately across `"all"`, `"open"`, and `"done"`',
        'Matches `searchTerm` case-insensitively',
        'Orders `high` before `medium` before `low`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 03 of 12 · Composable Filter & Sort',
        diagram: {
          type: 'flow',
          title: 'Derived List Pipeline',
          caption: 'Filter by status -> Filter by search text -> Sort by priority rank.',
          nodes: ['Status Filter', 'Lowercase Title Search', 'Priority Rank Sort'],
        },
        sections: [
          {
            heading: 'Priority Rank Map',
            explanation:
              'Map `{ high: 0, medium: 1, low: 2 }` so `.sort((a, b) => rank[a.priority] - rank[b.priority])` orders urgency cleanly.',
          },
        ],
        liveExample: {
          title: 'Live Example: Filter & Rank',
          description: 'Compose status, search, and rank.',
          code: 'const RANK = { high: 0, medium: 1, low: 2 };\nconst q = (searchTerm || "").trim().toLowerCase();\nreturn tasks\n  .filter(t => statusFilter === "all" ? true : statusFilter === "done" ? t.completed : !t.completed)\n  .filter(t => !q || t.title.toLowerCase().includes(q))\n  .sort((a, b) => (RANK[a.priority] ?? 9) - (RANK[b.priority] ?? 9));',
          expectedOutput: 'Clean sorted task view.',
        },
        commonMistake: {
          title: 'Alphabetical Sorting on `"high"`, `"medium"`, `"low"`',
          wrongWay: 'tasks.sort((a, b) => a.priority.localeCompare(b.priority))',
          rightWay: 'Use an explicit numeric rank map `{ high: 0, medium: 1, low: 2 }`.',
          whyItHappens:
            'Alphabetically `"low"` comes before `"medium"`, inverting true urgency.',
        },
        tryItMission:
          'Implement `queryTasks` and test across status, search, and priority ordering.',
      },
      knowledgeCheck: {
        question: 'Why is keeping filtered lists as a pure derived value better than duplicating `filteredTasks` in state?',
        options: [
          'Derived computation guarantees the view never goes out of sync with the underlying tasks',
          'JavaScript arrays cannot hold more than 5 items in state',
          'Derived values skip all CSS styling',
        ],
        correctIndex: 0,
        explanation: 'Single source of truth avoids stale synchronization bugs when tasks update.',
      },
      hints: [
        'Use `const RANK = { high: 0, medium: 1, low: 2 };`.',
        'Trim and lowercase `searchTerm` before `.includes(q)`.',
      ],
      referenceSolution: `function queryTasks(tasks, statusFilter, searchTerm) {
  const RANK = { high: 0, medium: 1, low: 2 };
  const q = String(searchTerm ?? "").trim().toLowerCase();
  return tasks
    .filter((t) => {
      if (statusFilter === "done") return Boolean(t.completed);
      if (statusFilter === "open") return !t.completed;
      return true;
    })
    .filter((t) => !q || t.title.toLowerCase().includes(q))
    .sort((a, b) => (RANK[a.priority] ?? 9) - (RANK[b.priority] ?? 9));
}`,
      starterCode: `function queryTasks(tasks, statusFilter, searchTerm) {
  // TODO: Filter by statusFilter & searchTerm, then sort high -> medium -> low
  return tasks;
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Filters open tasks by search term and sorts priority correctly',
          expression: '(() => { const items = [{ id: "1", title: "Fix Billing", priority: "low", completed: false }, { id: "2", title: "Fix Auth", priority: "high", completed: false }, { id: "3", title: "Fix Old", priority: "high", completed: true }]; const res = queryTasks(items, "open", "fix"); return res.length === 2 && res[0].id === "2" && res[1].id === "1"; })()',
          expectedDescription: 'Returns open matching items with high priority first',
        },
      ],
    },

    {
      id: 'web-m4',
      number: '04',
      title: 'REST API Design & HTTP Semantics',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'deliverable',
      lessonSummary:
        'Clean APIs speak consistent HTTP. Choose proper resource URLs (`POST /api/invoices`, `PATCH /api/invoices/:id`), accurate status codes (`201 Created`, `400/422 Validation`, `409 Conflict`), and idempotent semantics.',
      keyConcepts: [
        'Plural noun resource endpoints + HTTP verbs instead of `/getInvoiceByPost`',
        '`201 Created` on resource creation, `401` vs `403` auth boundaries, `422` validation',
        'Why safe GET requests must never mutate database state',
      ],
      architectureNote:
        'Using `GET /api/deleteAccount` allows link prefetchers or CSRF image tags to wipe user accounts silently.',
      deliverableTitle: 'Design a Billing API Contract & Error Mapping',
      deliverablePrompt:
        'An engineer built `GET /api/createInvoice` returning `200 OK` even when validation fails (`{ error: "invalid" }`). Specify the proper REST endpoint, HTTP verb, and status codes for creation vs validation failure.',
      acceptanceCriteria: [
        'Uses `POST /api/invoices` with `201 Created` on success',
        'Returns `400` or `422` on invalid input instead of `200 OK`',
        'Distinguishes `401 Unauthorized` from `403 Forbidden`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 04 of 12 · RESTful HTTP Contract',
        diagram: {
          type: 'flow',
          title: 'HTTP Status Code Boundaries',
          caption: 'Signal outcomes truthfully so clients, retries, and proxies behave reliably.',
          nodes: ['POST /api/invoices -> 201', 'Bad Payload -> 400/422', 'Forbidden -> 403'],
        },
        sections: [
          {
            heading: 'Never Return 200 OK on Errors',
            explanation:
              'Returning `200 OK` with `{ error: "..." }` tricks browser `fetch` checks (`res.ok`) and CDN caches into treating failures as successes.',
          },
        ],
        liveExample: {
          title: 'Live Example: Crisp Status Mapping',
          description: 'Proper REST contract.',
          code: 'POST /api/invoices -> 201 Created\nInvalid amount -> 422 Unprocessable Entity (or 400 Bad Request)\nMissing login -> 401 Unauthorized\nWrong account owner -> 403 Forbidden',
          expectedOutput: 'Predictable client and proxy handling.',
        },
        commonMistake: {
          title: 'Mutating State Inside `GET` Routes',
          wrongWay: 'GET /api/invoices/create?amount=500',
          rightWay: 'POST /api/invoices with JSON body + CSRF/session check.',
          whyItHappens:
            'Browser prefetchers and crawlers hit GET URLs automatically.',
        },
        tryItMission:
          'Select the proper REST design and document status codes for validation and auth failures.',
      },
      knowledgeCheck: {
        question: 'Which HTTP status code properly distinguishes "user is logged in, yet does not own this invoice" from "not logged in"?',
        options: [
          '403 Forbidden (vs 401 Unauthorized when unauthenticated)',
          '200 OK',
          '404 Created',
        ],
        correctIndex: 0,
        explanation: '401 means authentication is missing/invalid; 403 means authenticated identity lacks permission.',
      },
      hints: [
        'Select `POST /api/invoices` returning `201 Created` and `400`/`422` on invalid payloads.',
        'Mention `401` or `403` in your error handling summary.',
      ],
      referenceSolution: `1. Proper Endpoint: POST /api/invoices returning 201 Created on success and 400/422 on invalid payload
2. Auth & Error Status Codes: Return 422 (or 400) for malformed invoice fields, 401 when no valid session exists, and 403 Forbidden when an authenticated user attempts to access another tenant's invoice.`,
      deliverableFields: [
        {
          id: 'rest_design',
          label: 'Correct Invoice Creation Route & Status',
          placeholder: 'Select REST design',
          type: 'select',
          options: [
            'POST /api/invoices returning 201 Created on success and 400/422 on invalid input',
            'GET /api/createInvoice returning 200 OK even on invalid payloads',
            'DELETE /api/invoices to create new records',
          ],
          helperText: 'Pick the proper REST route design.',
          validationRule: {
            exactOption: 'POST /api/invoices returning 201 Created on success and 400/422 on invalid input',
            errorMessage: 'Use POST /api/invoices with 201 Created and 4xx errors.',
          },
        },
        {
          id: 'error_codes',
          label: 'Validation & Authorization Status Mapping',
          placeholder: 'Explain 400/422 validation vs 401/403 auth codes...',
          type: 'textarea',
          helperText: 'Mention `403` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['403'], errorMessage: 'Explain 403 Forbidden for unauthorized resource access.' },
        },
      ],
    },

    {
      id: 'web-m5',
      number: '05',
      title: 'Strict Server Payload Schema Validator',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'TypeScript types disappear at runtime! Every API route must validate incoming `req.json()` payloads—checking email format, positive integer `amountCents`, and whitelisted currency codes—before touching your database.',
      keyConcepts: [
        'Runtime validation beyond compile-time TypeScript interfaces',
        'Using integer cents (`Number.isInteger(cents) && cents > 0`) to avoid float bugs',
        'Returning field-level validation errors cleanly',
      ],
      architectureNote:
        'Never store money as floating-point dollars (`19.99 + 0.01`); validate integer cents (`2000`) at the API gate.',
      deliverableTitle: 'Write `validateInvoicePayload(body)`',
      deliverablePrompt:
        'Validate `{ email, amountCents, currency }`. Return `{ valid: errors.length === 0, errors }`. Require valid `email` containing `@` and `.`, `Number.isInteger(amountCents) && amountCents > 0`, and `currency` in `["USD", "EUR", "GBP"]`.',
      acceptanceCriteria: [
        'Passes valid integer-cent USD/EUR/GBP payloads with zero errors',
        'Rejects negative/float `amountCents` and unsupported currencies',
        'Rejects missing or invalid emails cleanly',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 05 of 12 · Runtime Schema Gate',
        diagram: {
          type: 'branch-decision',
          title: 'Zero-Trust API Input Validation',
          caption: 'Validate every incoming JSON field at runtime before calling DB or Stripe SDKs.',
          nodes: ['Raw JSON Body', 'Email + Int Cents + Currency', 'Valid or Field Errors[]'],
        },
        sections: [
          {
            heading: 'Integer Cents Prevent Rounding Drift',
            explanation:
              'In IEEE-754 floats, `0.1 + 0.2 === 0.30000000000000004`. Requiring `Number.isInteger(amountCents) && amountCents > 0` blocks both negative-charge exploits and float rounding errors.',
          },
        ],
        liveExample: {
          title: 'Live Example: Runtime Validator',
          description: 'Collect explicit validation messages.',
          code: 'const errors = [];\nif (typeof body?.email !== "string" || !body.email.includes("@") || !body.email.includes(".")) errors.push("Invalid email");\nif (!Number.isInteger(body?.amountCents) || body.amountCents <= 0) errors.push("Positive integer cents required");',
          expectedOutput: 'Rejects malformed payloads with clear errors.',
        },
        commonMistake: {
          title: 'Trusting `interface InvoiceBody` at Runtime',
          wrongWay: 'const data = await req.json() as InvoiceBody; // zero runtime safety!',
          rightWay: 'Validate types, ranges, and allowed enums on every API route.',
          whyItHappens:
            'Attackers send `curl` payloads with negative `amountCents` directly to your server.',
        },
        tryItMission:
          'Complete `validateInvoicePayload(body)` and verify all test cases.',
      },
      knowledgeCheck: {
        question: 'Why must backend billing APIs validate `amountCents` with `Number.isInteger` and `> 0` at runtime even when using TypeScript?',
        options: [
          'TypeScript interfaces are stripped at compile time and cannot stop malicious HTTP payloads at runtime',
          'JSON automatically turns all integers into booleans',
          'TypeScript forbids using integers in APIs',
        ],
        correctIndex: 0,
        explanation: 'External HTTP callers bypass TypeScript types completely, requiring explicit runtime validation.',
      },
      hints: [
        'Check `["USD", "EUR", "GBP"].includes(body?.currency)`.',
        'Return `{ valid: errors.length === 0, errors }`.',
      ],
      referenceSolution: `function validateInvoicePayload(body) {
  const errors = [];
  if (typeof body?.email !== "string" || !body.email.includes("@") || !body.email.includes(".")) {
    errors.push("Valid email is required");
  }
  if (!Number.isInteger(body?.amountCents) || body.amountCents <= 0) {
    errors.push("amountCents must be a positive integer");
  }
  if (!["USD", "EUR", "GBP"].includes(body?.currency)) {
    errors.push("Unsupported currency");
  }
  return { valid: errors.length === 0, errors };
}`,
      starterCode: `function validateInvoicePayload(body) {
  const errors = [];
  // TODO: Validate email, positive integer amountCents, and USD/EUR/GBP currency
  return { valid: errors.length === 0, errors };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Accepts valid payload cleanly',
          expression: 'validateInvoicePayload({ email: "alex@acme.io", amountCents: 4900, currency: "USD" }).valid === true',
          expectedDescription: 'Valid payload passes with zero errors',
        },
        {
          id: 't2',
          label: 'Rejects negative float cents, bad email, and unknown currency',
          expression: '(() => { const r = validateInvoicePayload({ email: "bad", amountCents: -12.5, currency: "DOGE" }); return r.valid === false && r.errors.length === 3; })()',
          expectedDescription: 'Catches all 3 invalid fields',
        },
      ],
    },

    {
      id: 'web-m6',
      number: '06',
      title: 'Pagination Envelopes & Safe Bounds',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Returning 50,000 rows from `GET /api/tasks` crashes browsers and databases. Implement deterministic **pagination** returning `{ data, meta: { page, pageSize, totalItems, totalPages, hasNext } }` with clamped bounds.',
      keyConcepts: [
        'Clamping `page >= 1` and capping `pageSize` (1..50) against abuse',
        'Computing `offset = (safePage - 1) * safeSize` and `totalPages`',
        'Returning `hasNext` cleanly for frontend infinite scroll or Next buttons',
      ],
      architectureNote:
        'Capping `pageSize` on the server prevents malicious callers from requesting `?pageSize=10000000`.',
      deliverableTitle: 'Implement `paginateRecords(items, page, pageSize)`',
      deliverablePrompt:
        'Clamp `safePage = Math.max(1, Math.floor(page || 1))` and `safeSize = Math.min(50, Math.max(1, Math.floor(pageSize || 10)))`. Slice `items` cleanly and return `{ data, meta: { page: safePage, pageSize: safeSize, totalItems, totalPages, hasNext } }`.',
      acceptanceCriteria: [
        'Clamps negative pages to 1 and huge pageSize to 50',
        'Slices exact zero-indexed offset chunk',
        'Computes accurate `totalPages` and `hasNext` boolean',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 06 of 12 · Bounded API Pagination',
        diagram: {
          type: 'flow',
          title: 'Clamped Page Envelope',
          caption: 'Sanitize page and limit parameters before slicing records.',
          nodes: ['Clamp page & size (<=50)', 'Slice [start, start + size)', 'Return { data, meta }'],
        },
        sections: [
          {
            heading: 'Compute `totalPages` Cleanly on Empty Lists',
            explanation:
              'Use `Math.max(1, Math.ceil(totalItems / safeSize))` or `Math.ceil(totalItems / safeSize)` and check `hasNext = safePage < totalPages`.',
          },
        ],
        liveExample: {
          title: 'Live Example: Page Slice',
          description: 'Safe slice and metadata.',
          code: 'const safePage = Math.max(1, Math.floor(page || 1));\nconst safeSize = Math.min(50, Math.max(1, Math.floor(pageSize || 10)));\nconst start = (safePage - 1) * safeSize;\nconst data = items.slice(start, start + safeSize);',
          expectedOutput: 'Consistent paginated JSON envelope.',
        },
        commonMistake: {
          title: 'Trusting `pageSize` Directly Without an Upper Cap',
          wrongWay: 'items.slice(0, req.query.pageSize) // caller asks for 1,000,000 rows!',
          rightWay: 'Clamp `safeSize = Math.min(50, Math.max(1, ...))`.',
          whyItHappens:
            'Unbounded query limits invite memory exhaustion denial-of-service.',
        },
        tryItMission:
          'Write `paginateRecords` and test normal pages plus out-of-bounds clamping.',
      },
      knowledgeCheck: {
        question: 'Why should an API server clamp `pageSize` (for example, max 50) even if the frontend UI only asks for 10?',
        options: [
          'Direct HTTP attackers can request `?pageSize=1000000` to exhaust database/server memory',
          'Slices larger than 50 corrupt JSON syntax',
          'Browsers refuse arrays longer than 50 items',
        ],
        correctIndex: 0,
        explanation: 'Server-side upper bounds prevent memory and database DoS via oversized queries.',
      },
      hints: [
        'Compute `totalPages = Math.ceil(items.length / safeSize)` and `hasNext = safePage < totalPages`.',
      ],
      referenceSolution: `function paginateRecords(items, page, pageSize) {
  const safePage = Math.max(1, Math.floor(page || 1));
  const safeSize = Math.min(50, Math.max(1, Math.floor(pageSize || 10)));
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / safeSize);
  const start = (safePage - 1) * safeSize;
  return {
    data: items.slice(start, start + safeSize),
    meta: {
      page: safePage,
      pageSize: safeSize,
      totalItems,
      totalPages,
      hasNext: safePage < totalPages,
    },
  };
}`,
      starterCode: `function paginateRecords(items, page, pageSize) {
  // TODO: Clamp page >= 1 and pageSize in [1, 50], then return { data, meta }
  return { data: [], meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 0, hasNext: false } };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Slices page 2 accurately with metadata',
          expression: '(() => { const p = paginateRecords([1,2,3,4,5], 2, 2); return p.data.length === 2 && p.data[0] === 3 && p.meta.totalPages === 3 && p.meta.hasNext === true; })()',
          expectedDescription: 'Page 2 of size 2 yields [3, 4], hasNext: true',
        },
        {
          id: 't2',
          label: 'Clamps negative page and oversized pageSize',
          expression: '(() => { const p = paginateRecords([1,2,3], -4, 999); return p.meta.page === 1 && p.meta.pageSize === 50 && p.meta.hasNext === false; })()',
          expectedDescription: 'Clamps page to 1 and pageSize to 50',
        },
      ],
    },

    {
      id: 'web-m7',
      number: '07',
      title: 'Relational Backend Queries With SQL JOIN',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Backends join normalized user accounts with billing subscriptions so profile changes never require updating 10 billing tables. Query active `"pro"` accounts by joining `accounts` and `subscriptions`.',
      keyConcepts: [
        'Joining `accounts` (`a`) with `subscriptions` (`s`) on `account_id`',
        'Filtering strictly active paid plans (`s.status = \'active\'`)',
        'Ordering results deterministically',
      ],
      architectureNote:
        'Normalized foreign keys keep billing status and account identity cleanly decoupled yet queryable in milliseconds.',
      deliverableTitle: 'Query Active Pro Accounts in SQL',
      deliverablePrompt:
        'Join `accounts` (`a`) and `subscriptions` (`s`) on `a.account_id = s.account_id`. Return `a.account_id, a.email, s.plan, s.mrr_usd` where `s.status = \'active\'`, ordered by `a.account_id ASC`.',
      acceptanceCriteria: [
        'Joins `accounts` and `subscriptions` accurately',
        'Filters strictly on `s.status = \'active\'`',
        'Excludes canceled trials and orders by `account_id`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 07 of 12 · Normalized API Data Join',
        diagram: {
          type: 'table-join',
          title: 'Joining Accounts With Subscriptions',
          caption: 'Keep identity separate from billing state and join cleanly in API read endpoints.',
          nodes: ['accounts (account_id)', 'INNER JOIN subscriptions', "WHERE status = 'active'"],
        },
        sections: [
          {
            heading: 'Zero Stale Duplicated Plan Columns',
            explanation:
              'Joining `subscriptions` guarantees your dashboard never reads a stale cached plan string after a user cancels.',
          },
        ],
        liveExample: {
          title: 'Live Example: Active Subscription Query',
          description: 'Join accounts to active plans.',
          code: "SELECT a.account_id, a.email, s.plan, s.mrr_usd\nFROM accounts a\nINNER JOIN subscriptions s ON a.account_id = s.account_id\nWHERE s.status = 'active'\nORDER BY a.account_id ASC;",
          expectedOutput: 'Returns only active paying accounts.',
        },
        commonMistake: {
          title: 'Forgetting `WHERE s.status = \'active\'`',
          wrongWay: 'Returning canceled records in active entitlement checks.',
          rightWay: "Filter `WHERE s.status = 'active'` explicitly.",
          whyItHappens:
            'Canceled subscriptions stay in history tables for audit and invoicing.',
        },
        tryItMission:
          'Write the SQL join for active account subscriptions and run verification.',
      },
      knowledgeCheck: {
        question: 'Why do SaaS databases store `subscriptions` in a separate table linked by `account_id` instead of overwriting one column on `accounts`?',
        options: [
          'It preserves plan history, upgrades, and cancellation audits cleanly via relational foreign keys',
          'SQL forbids storing numbers inside an accounts table',
          'Separate tables eliminate the need for HTTPS',
        ],
        correctIndex: 0,
        explanation: 'Normalization preserves historical billing state while avoiding duplicate update anomalies.',
      },
      hints: [
        'Use `INNER JOIN subscriptions s ON a.account_id = s.account_id`.',
        "Filter `WHERE s.status = 'active' ORDER BY a.account_id ASC`.",
      ],
      referenceSolution: `SELECT a.account_id, a.email, s.plan, s.mrr_usd
FROM accounts a
INNER JOIN subscriptions s ON a.account_id = s.account_id
WHERE s.status = 'active'
ORDER BY a.account_id ASC;`,
      starterCode: `SELECT a.account_id, a.email, s.plan, s.mrr_usd
FROM accounts a
-- INNER JOIN subscriptions s ON a.account_id = s.account_id WHERE s.status = 'active'`,
      sqlTables: {
        accounts: [
          { account_id: 1, email: 'maya@fin.io' },
          { account_id: 2, email: 'old@trial.io' },
          { account_id: 3, email: 'devon@saas.dev' },
        ],
        subscriptions: [
          { sub_id: 10, account_id: 1, plan: 'pro', mrr_usd: 49, status: 'active' },
          { sub_id: 11, account_id: 2, plan: 'pro', mrr_usd: 49, status: 'canceled' },
          { sub_id: 12, account_id: 3, plan: 'team', mrr_usd: 149, status: 'active' },
        ],
      },
      sandboxTests: [
        {
          id: 't1',
          label: 'Returns strictly the 2 active accounts',
          expression: 'rows.length === 2 && rows[0].account_id === 1 && rows[1].account_id === 3',
          expectedDescription: 'Excludes canceled account_id 2',
        },
        {
          id: 't2',
          label: 'Projects plan and mrr_usd accurately',
          expression: 'rows[0].plan === "pro" && rows[1].mrr_usd === 149',
          expectedDescription: 'Includes active plan and MRR',
        },
      ],
    },

    {
      id: 'web-m8',
      number: '08',
      title: 'RBAC & Ownership Guard Against IDOR Attacks',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'An **Insecure Direct Object Reference (IDOR)** occurs when User A requests `/api/invoices/992` owned by User B and the server forgets to check ownership. Build `canAccessResource(sessionUser, resource)` enforcing authentication, ownership, or `"admin"` role.',
      keyConcepts: [
        'Returning `401` when `sessionUser` is missing',
        'Checking `resource.ownerId === sessionUser.id || sessionUser.role === "admin"`',
        'Returning `403` rather than letting sequential IDs leak neighbor data',
      ],
      architectureNote:
        'Never trust a client-passed `userId` field; always compare against the verified server session ID.',
      deliverableTitle: 'Write `canAccessResource(sessionUser, resource)`',
      deliverablePrompt:
        'Return `{ allowed: false, status: 401 }` if `!sessionUser || !sessionUser.id`. Return `{ allowed: true, status: 200 }` if `sessionUser.role === "admin"` or `sessionUser.id === resource.ownerId`. Otherwise return `{ allowed: false, status: 403 }`.',
      acceptanceCriteria: [
        'Rejects unauthenticated callers with 401',
        'Allows resource owner and admins with 200',
        'Rejects cross-tenant IDOR attempts with 403',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 08 of 12 · Server-Side IDOR Defense',
        diagram: {
          type: 'branch-decision',
          title: 'Route Authorization Guard',
          caption: 'Verify session presence first, then verify ownership or admin privilege.',
          nodes: ['Has Session? (else 401)', 'Owner OR Admin? (else 403)', '200 Allowed'],
        },
        sections: [
          {
            heading: 'Check Auth on Every Mutating & Private Route',
            explanation:
              'Hiding an Edit button in React UI does NOT protect the underlying API route. Every server handler must enforce ownership.',
          },
        ],
        liveExample: {
          title: 'Live Example: IDOR Guard',
          description: 'Deterministic auth check.',
          code: 'if (!sessionUser || !sessionUser.id) return { allowed: false, status: 401 };\nif (sessionUser.role === "admin" || sessionUser.id === resource.ownerId) return { allowed: true, status: 200 };\nreturn { allowed: false, status: 403 };',
          expectedOutput: 'Blocks unauthorized cross-user access.',
        },
        commonMistake: {
          title: 'Only Checking `if (sessionUser)` Without Ownership',
          wrongWay: 'if (sessionUser) return invoice; // Any logged-in user reads anyone else!',
          rightWay: 'Require `sessionUser.id === resource.ownerId || sessionUser.role === "admin"`.',
          whyItHappens:
            'Authentication alone proves *who* you are—authorization proves *what* you are allowed to touch.',
        },
        tryItMission:
          'Implement `canAccessResource` and verify 401, 200, and 403 cases.',
      },
      knowledgeCheck: {
        question: 'What vulnerability occurs when User A edits the URL `/api/orders/105` to `/api/orders/106` and reads User B\'s order?',
        options: [
          'IDOR (Insecure Direct Object Reference / Broken Object Level Authorization)',
          'CSS Flexbox wrapping',
          'DNS TTL caching',
        ],
        correctIndex: 0,
        explanation: 'Missing server-side ownership checks on object IDs create IDOR data breaches.',
      },
      hints: [
        'Return `401` if `!sessionUser?.id`.',
        'Check `sessionUser.role === "admin" || sessionUser.id === resource.ownerId`.',
      ],
      referenceSolution: `function canAccessResource(sessionUser, resource) {
  if (!sessionUser || !sessionUser.id) {
    return { allowed: false, status: 401 };
  }
  if (sessionUser.role === "admin" || sessionUser.id === resource.ownerId) {
    return { allowed: true, status: 200 };
  }
  return { allowed: false, status: 403 };
}`,
      starterCode: `function canAccessResource(sessionUser, resource) {
  // TODO: Return { allowed, status } with 401, 200, or 403
  return { allowed: false, status: 403 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Blocks anonymous caller with 401 and cross-tenant caller with 403',
          expression: 'canAccessResource(null, { ownerId: "u1" }).status === 401 && canAccessResource({ id: "u2", role: "user" }, { ownerId: "u1" }).status === 403',
          expectedDescription: 'Enforces 401 and 403 boundaries',
        },
        {
          id: 't2',
          label: 'Permits owner and admin cleanly with 200',
          expression: 'canAccessResource({ id: "u1", role: "user" }, { ownerId: "u1" }).allowed === true && canAccessResource({ id: "u9", role: "admin" }, { ownerId: "u1" }).status === 200',
          expectedDescription: 'Owner and admin allowed',
        },
      ],
    },

    {
      id: 'web-m9',
      number: '09',
      title: 'Sliding-Window Rate Limiter',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Protect login, OTP, and AI endpoints from scripted floods using a **sliding-window rate limiter**. Prune timestamps older than `nowMs - windowMs` and reject calls once recent count reaches `maxRequests`.',
      keyConcepts: [
        'Pruning expired timestamps outside `(nowMs - windowMs, nowMs]`',
        'Computing exact `remaining` quota vs `429 Too Many Requests`',
        'Returning updated timestamp history immutably',
      ],
      architectureNote:
        'Sliding windows prevent boundary bursts where fixed-minute counters allow 2× traffic across `:59` and `:01`.',
      deliverableTitle: 'Build `evaluateRateLimit(timestamps, nowMs, windowMs, maxRequests)`',
      deliverablePrompt:
        'Keep only timestamps strictly inside the window (`ts > nowMs - windowMs`). If `recent.length >= maxRequests`, return `{ allowed: false, remaining: 0, nextTimestamps: recent }`. Otherwise append `nowMs` and return `{ allowed: true, remaining: maxRequests - updated.length, nextTimestamps: updated }`.',
      acceptanceCriteria: [
        'Prunes expired timestamps older than `nowMs - windowMs`',
        'Blocks excess requests cleanly once limit is hit',
        'Updates `remaining` count accurately when allowed',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 09 of 12 · Sliding-Window Abuse Defense',
        diagram: {
          type: 'flow',
          title: 'Sliding-Window Limiter Flow',
          caption: 'Drop stale timestamps -> Compare active count -> Allow & record or emit 429.',
          nodes: ['Filter ts > nowMs - windowMs', 'Count < maxRequests?', 'Append nowMs or Block'],
        },
        sections: [
          {
            heading: 'Exact Window Pruning',
            explanation:
              'Filtering `timestamps.filter(ts => ts > nowMs - windowMs)` leaves only requests inside the trailing window.',
          },
        ],
        liveExample: {
          title: 'Live Example: Sliding Window',
          description: 'Allow up to 3 requests in 10s.',
          code: 'const recent = timestamps.filter((ts) => ts > nowMs - windowMs);\nif (recent.length >= maxRequests) return { allowed: false, remaining: 0, nextTimestamps: recent };\nconst updated = [...recent, nowMs];\nreturn { allowed: true, remaining: maxRequests - updated.length, nextTimestamps: updated };',
          expectedOutput: 'Blocks request #4 cleanly.',
        },
        commonMistake: {
          title: 'Recording Rejected Attempts Inside the Allowed Bucket Forever',
          wrongWay: 'Appending `nowMs` even after rejecting, locking users out indefinitely.',
          rightWay: 'Only append `nowMs` when the request is allowed.',
          whyItHappens:
            'Counting blocked retries extends lockouts needlessly.',
        },
        tryItMission:
          'Implement `evaluateRateLimit` and verify window pruning and block thresholds.',
      },
      knowledgeCheck: {
        question: 'What advantage does a sliding-window rate limiter have over a fixed clock-minute bucket?',
        options: [
          'It prevents burst doubling right across the :59s -> :01s minute boundary',
          'It disables SSL verification',
          'It allows unlimited requests from bots',
        ],
        correctIndex: 0,
        explanation: 'A rolling window enforces the cap continuously across any consecutive `windowMs` interval.',
      },
      hints: [
        'Filter `timestamps.filter((ts) => ts > nowMs - windowMs)`.',
        'If `recent.length >= maxRequests`, return `allowed: false, remaining: 0`.',
      ],
      referenceSolution: `function evaluateRateLimit(timestamps, nowMs, windowMs, maxRequests) {
  const recent = timestamps.filter((ts) => ts > nowMs - windowMs);
  if (recent.length >= maxRequests) {
    return { allowed: false, remaining: 0, nextTimestamps: recent };
  }
  const nextTimestamps = [...recent, nowMs];
  return {
    allowed: true,
    remaining: maxRequests - nextTimestamps.length,
    nextTimestamps,
  };
}`,
      starterCode: `function evaluateRateLimit(timestamps, nowMs, windowMs, maxRequests) {
  // TODO: Prune timestamps <= nowMs - windowMs and check maxRequests
  return { allowed: true, remaining: maxRequests, nextTimestamps: timestamps };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Prunes expired timestamps and tracks remaining quota',
          expression: '(() => { const r = evaluateRateLimit([1000, 11000, 12000], 15000, 10000, 3); return r.allowed === true && r.remaining === 0 && r.nextTimestamps.length === 3; })()',
          expectedDescription: 'Drops 1000ms entry, allows 15000ms (3rd of 3)',
        },
        {
          id: 't2',
          label: 'Blocks 4th request inside active window',
          expression: 'evaluateRateLimit([11000, 12000, 14000], 15000, 10000, 3).allowed === false',
          expectedDescription: 'Blocks once 3 recent calls exist',
        },
      ],
    },

    {
      id: 'web-m10',
      number: '10',
      title: 'Idempotent Webhook & Retry Deduplication',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Payment providers retry webhooks if responses time out. Without **idempotency**, your app credits a wallet or sends an invoice twice! Track processed `eventId` keys in `processWebhookOnce(ledger, event)` so duplicates return `"DUPLICATE_SKIPPED"` safely.',
      keyConcepts: [
        'Using unique `eventId` idempotency keys across webhook retries',
        'Applying financial/state credit strictly once on `"PROCESSED"`',
        'Returning clean `200` no-op status on retries so gateways stop retrying',
      ],
      architectureNote:
        'Idempotency guarantees exact-once business effects over at-least-once network delivery.',
      deliverableTitle: 'Write `processWebhookOnce(ledger, event)`',
      deliverablePrompt:
        '`ledger` has `{ processedIds: string[], credits: Record<string, number> }` and `event` is `{ eventId, accountId, amount }`. If `processedIds.includes(event.eventId)`, return `{ status: "DUPLICATE_SKIPPED", ledger }` unchanged; else record `eventId`, add `event.amount` to `credits[event.accountId]`, and return `{ status: "PROCESSED", ledger: updated }`.',
      acceptanceCriteria: [
        'Credits account accurately on first delivery of `eventId`',
        'Skips duplicate `eventId` deliveries without double-crediting',
        'Returns clean immutable updated ledger',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 10 of 12 · Exact-Once Idempotency',
        diagram: {
          type: 'branch-decision',
          title: 'Webhook Deduplication Gate',
          caption: 'Check eventId uniqueness before mutating balances so retries never double-charge or double-credit.',
          nodes: ['Webhook (eventId)', 'Seen Before?', 'Skip Safely OR Credit Once'],
        },
        sections: [
          {
            heading: 'At-Least-Once Network Reality',
            explanation:
              'Stripe, GitHub, and Slack all retry webhooks when a server hiccups. Checking a persisted `processedIds` key turns duplicate retries into safe no-ops.',
          },
        ],
        liveExample: {
          title: 'Live Example: Idempotent Credit',
          description: 'Safe single-credit webhook processor.',
          code: 'if (ledger.processedIds.includes(event.eventId)) return { status: "DUPLICATE_SKIPPED", ledger };\nconst prev = ledger.credits[event.accountId] ?? 0;\nreturn { status: "PROCESSED", ledger: { processedIds: [...ledger.processedIds, event.eventId], credits: { ...ledger.credits, [event.accountId]: prev + event.amount } } };',
          expectedOutput: 'Replaying the same event twice leaves balance unchanged.',
        },
        commonMistake: {
          title: 'Returning 500 Errors on Duplicate Events',
          wrongWay: 'Throwing 500 when seeing an eventId twice.',
          rightWay: 'Skip updating state and return 200 (`DUPLICATE_SKIPPED`) so the sender marks it delivered.',
          whyItHappens:
            '500 responses tell webhook senders to keep retrying for days.',
        },
        tryItMission:
          'Implement `processWebhookOnce` and verify double-delivery safety.',
      },
      knowledgeCheck: {
        question: 'Why should an idempotent webhook endpoint return HTTP 200 when it sees a duplicate `eventId`?',
        options: [
          'To skip duplicate processing while telling the provider the event is safely handled so retries stop',
          'To force the provider to double-charge the customer',
          'To clear the browser cache',
        ],
        correctIndex: 0,
        explanation: 'Returning 200 without re-applying the effect stops further retries cleanly.',
      },
      hints: [
        'Check `ledger.processedIds.includes(event.eventId)` first.',
        'Clone `processedIds` and `credits` immutably when processing.',
      ],
      referenceSolution: `function processWebhookOnce(ledger, event) {
  if (ledger.processedIds.includes(event.eventId)) {
    return { status: "DUPLICATE_SKIPPED", ledger };
  }
  const prevBalance = ledger.credits[event.accountId] ?? 0;
  return {
    status: "PROCESSED",
    ledger: {
      processedIds: [...ledger.processedIds, event.eventId],
      credits: {
        ...ledger.credits,
        [event.accountId]: prevBalance + event.amount,
      },
    },
  };
}`,
      starterCode: `function processWebhookOnce(ledger, event) {
  // TODO: Skip if eventId already processed; otherwise credit account once
  return { status: "PROCESSED", ledger };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Credits once on first delivery and skips replay without double-crediting',
          expression: '(() => { const init = { processedIds: [], credits: { a1: 100 } }; const r1 = processWebhookOnce(init, { eventId: "ev_1", accountId: "a1", amount: 50 }); const r2 = processWebhookOnce(r1.ledger, { eventId: "ev_1", accountId: "a1", amount: 50 }); return r1.status === "PROCESSED" && r1.ledger.credits.a1 === 150 && r2.status === "DUPLICATE_SKIPPED" && r2.ledger.credits.a1 === 150; })()',
          expectedDescription: 'Balance reaches 150 once even after replay',
        },
      ],
    },

    {
      id: 'web-m11',
      number: '11',
      title: 'Core Web Vitals, Caching & Optimistic Rollback',
      durationMinutes: 20,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'deliverable',
      lessonSummary:
        'Fast full-stack UX optimizes perceived speed (**LCP**, **INP**, **CLS**) alongside resilient failure recovery—using **optimistic UI updates with rollback** if an API call fails and safe `Cache-Control` headers.',
      keyConcepts: [
        'Preventing Cumulative Layout Shift (CLS) with explicit image dimensions',
        'Optimistic state rollback on failed network mutations',
        'Never caching private user `/api/me` data in shared public CDNs (`private, no-store`)',
      ],
      architectureNote:
        'Accidentally putting `public, max-age=3600` on `/api/account` caches User A\'s profile on the CDN for User B.',
      deliverableTitle: 'Specify Caching & Optimistic Failure Recovery',
      deliverablePrompt:
        'Your team wants instant task-toggle clicks and fast profile loads. Choose the safe private API cache header and outline optimistic UI rollback when `PATCH /api/tasks/:id` returns 500.',
      acceptanceCriteria: [
        'Sets `private, no-store` on authenticated user API responses',
        'Snapshots prior state before applying optimistic UI flip',
        'Restores prior snapshot and surfaces user retry message on failure',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 11 of 12 · Speed & Safe Caching',
        diagram: {
          type: 'loop-cycle',
          title: 'Optimistic Update With Safe Rollback',
          caption: 'Update UI immediately for <50ms feel, yet restore the exact prior snapshot if the server rejects.',
          nodes: ['Save prevSnapshot', 'Apply Optimistic UI', 'On Error -> Rollback & Notify'],
        },
        sections: [
          {
            heading: 'Public Assets vs Private User JSON',
            explanation:
              'Immutable hashed static bundles can cache for 1 year (`public, max-age=31536000, immutable`), while authenticated API endpoints must set `Cache-Control: private, no-store`.',
          },
        ],
        liveExample: {
          title: 'Live Example: Rollback Contract',
          description: 'Safe optimistic update flow.',
          code: 'const prev = tasks;\nsetTasks(toggleTaskCompleted(tasks, id));\ntry { await patchTask(id); } catch { setTasks(prev); showError("Could not save"); }',
          expectedOutput: 'Instant feedback with zero silent data drift.',
        },
        commonMistake: {
          title: 'Marking Personalized APIs as `s-maxage=60`',
          wrongWay: 'Cache-Control: public, s-maxage=60 on /api/billing',
          rightWay: 'Cache-Control: private, no-store on personalized endpoints.',
          whyItHappens:
            'Shared CDN caches serve one logged-in user\'s response to the next visitor.',
        },
        tryItMission:
          'Select the safe private cache rule and explain optimistic snapshot rollback.',
      },
      knowledgeCheck: {
        question: 'Which `Cache-Control` header safely protects an authenticated `/api/billing` endpoint from leaking user data across CDN edges?',
        options: [
          'Cache-Control: private, no-store',
          'Cache-Control: public, s-maxage=3600',
          'Cache-Control: public, immutable',
        ],
        correctIndex: 0,
        explanation: '`private, no-store` forbids shared proxies and CDNs from caching sensitive per-user payloads.',
      },
      hints: [
        'Select `private, no-store` for authenticated user endpoints.',
        'Mention `rollback` or `snapshot` in your optimistic error handler.',
      ],
      referenceSolution: `1. Private API Caching: Set Cache-Control: private, no-store on authenticated API responses so CDNs never share user data across sessions
2. Optimistic Rollback: Snapshot the previous tasks array before applying the optimistic UI toggle; if PATCH fails with 500, restore the saved snapshot via rollback and show a non-blocking retry toast.`,
      deliverableFields: [
        {
          id: 'cache_policy',
          label: 'Authenticated API Cache Policy',
          placeholder: 'Select cache policy',
          type: 'select',
          options: [
            'Set Cache-Control: private, no-store on authenticated APIs; cache static hashed bundles publicly',
            'Set Cache-Control: public, s-maxage=3600 on /api/billing for speed',
            'Disable all browser caching on JS and CSS bundles',
          ],
          helperText: 'Choose the safe cache strategy.',
          validationRule: {
            exactOption: 'Set Cache-Control: private, no-store on authenticated APIs; cache static hashed bundles publicly',
            errorMessage: 'Never cache personalized endpoints publicly on CDNs.',
          },
        },
        {
          id: 'rollback_plan',
          label: 'Optimistic Mutation Failure Recovery',
          placeholder: 'Describe saving previous snapshot and rolling back on 500 error...',
          type: 'textarea',
          helperText: 'Include `rollback` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['rollback'], errorMessage: 'Explain rolling back to the prior state snapshot on failure.' },
        },
      ],
    },

    {
      id: 'web-m12',
      number: '12',
      title: 'Final project: Web & API Code Pack Final Project',
      durationMinutes: 180,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'rubric',
      lessonSummary:
        'Synthesize your entire 12-lesson web engineering stack into a clean **Full-Stack SaaS Architecture Brief** connecting immutable frontend state, REST & SQL data contracts, RBAC/rate-limit/idempotency security, and caching/Web Vitals.',
      keyConcepts: [
        'Connecting immutable client state and bounded pagination to REST contracts',
        'Enforcing runtime schema validation and relational SQL normalization',
        'Defending backends via RBAC ownership, sliding-window rate limits, and idempotent webhooks',
      ],
      architectureNote:
        'Senior full-stack engineers design the frontend state, API boundary, SQL model, and failure modes as one cohesive system.',
      deliverableTitle: 'Submit Your Full-Stack SaaS Architecture Brief',
      deliverablePrompt:
        'Write an architecture brief documenting client state & pagination, REST validation & SQL joins, security defenses (IDOR/rate limit/idempotency), and private caching + optimistic rollback.',
      acceptanceCriteria: [
        'Covers normalized immutable state, filtering, and clamped pagination',
        'Details REST verbs/status codes, runtime validation, and SQL JOINs',
        'Specifies 401/403 RBAC IDOR guards, rate limiting, and webhook idempotency',
        'Documents private no-store caching and optimistic rollback',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 12 of 12 · Complete Full-Stack Web System',
        diagram: {
          type: 'capstone-assembly',
          title: 'End-to-End Full-Stack Web Stack',
          caption: 'Immutable UI -> Validated REST & Paginated Envelopes -> SQL & Security Guards.',
          nodes: ['Immutable State & Optimistic UI', 'REST Schema & SQL JOINs', 'RBAC, Rate Limit & Idempotency'],
        },
        sections: [
          {
            heading: 'Production-Grade Engineering',
            explanation:
              'Tie together every safeguard: client immutability + rollback, server runtime validation (`amountCents`), SQL joins, 401/403 IDOR checks, sliding-window rate limits, and idempotent webhook replay handling.',
          },
        ],
        liveExample: {
          title: 'Live Example: Complete Stack Summary',
          description: 'Structured 4-part capstone architecture.',
          code: '1. Frontend: Normalized models, immutable updates, and optimistic rollback.\n2. API & SQL: POST 201 / 422 validation, clamped pagination, and normalized account SQL JOINs.\n3. Security: 401/403 RBAC IDOR guard, sliding-window rate limiter, and webhook idempotency.\n4. Caching: private, no-store on user APIs and public caching on hashed static assets.',
          expectedOutput: 'Clears all 4 published-rubric pillars in the structured self-check.',
        },
        commonMistake: {
          title: 'Leaving Out Backend Safety Controls',
          wrongWay: '"We will use React and send JSON to the server."',
          rightWay: 'Cover `immutable`, `validation`, `sql`, `rbac`, `idempotency`, and `rollback`.',
          whyItHappens:
            'Production architecture reviews test edge cases like retries, IDOR, and cache leaks.',
        },
        tryItMission:
          'Write your complete Full-Stack Architecture Brief covering all 4 criteria.',
      },
      hints: [
        'Mention `immutable`, `pagination`, `validation`, and `sql`.',
        'Mention `rbac` (or `idor`), `rate`, `idempotency`, and `rollback`.',
      ],
      referenceSolution: `1. Frontend State & UX Performance: Incoming inputs normalize at the edge, lists stay immutable via map/spread updates, derived queries filter and sort by priority rank, and optimistic toggles keep a prior snapshot for automatic rollback on errors alongside private, no-store auth caching.
2. REST API Contracts & SQL Layer: Endpoints enforce proper verbs (POST /api/invoices returning 201 or 422), runtime schema validation on integer amountCents, clamped pagination envelopes (<= 50 items), and SQL INNER JOINs linking accounts to active subscriptions.
3. Security & Resilience Defenses: Every protected route runs RBAC ownership checks returning 401/403 against IDOR attacks, protects auth endpoints with sliding-window rate limiters, and enforces exact-once webhook idempotency keys so retries never double-credit balances.
4. Deployment & Web Vitals: Static assets carry immutable cache headers while images define explicit aspect ratios to prevent CLS.`,
      knowledgeCheck: {
        question: 'A payment webhook is delivered twice. What must your handler do?',
        options: ['Deduplicate by event id so the second delivery does not double-credit', 'Credit twice and reconcile later', 'Ignore all webhooks after the first'],
        correctIndex: 0,
        explanation: 'Idempotency keys/event ids make retries safe.',
      },
      rubricCriteria: [
        {
          id: 'r1',
          criterion: 'Immutable Client State, Derived Filters & Pagination',
          weight: 25,
          targetDescription: 'Covers normalized models, immutable updates, and clamped pagination bounds',
          requiredKeywordHints: ['immutable', 'pagination'],
          minWordCount: 15,
        },
        {
          id: 'r2',
          criterion: 'REST Semantics, Runtime Validation & SQL Normalization',
          weight: 25,
          targetDescription: 'Explains REST status codes, runtime schema checks, and SQL JOINs',
          requiredKeywordHints: ['validation', 'sql'],
          minWordCount: 15,
        },
        {
          id: 'r3',
          criterion: 'IDOR RBAC Authorization, Rate Limiting & Webhook Idempotency',
          weight: 25,
          targetDescription: 'Details 401/403 ownership checks, sliding-window limits, and idempotency keys',
          requiredKeywordHints: ['rbac', 'idempotency'],
          minWordCount: 15,
        },
        {
          id: 'r4',
          criterion: 'Safe Caching Boundaries & Optimistic Failure Rollback',
          weight: 25,
          targetDescription: 'Separates private no-store auth APIs from public assets and defines rollback',
          requiredKeywordHints: ['no-store', 'rollback'],
          minWordCount: 15,
        },
      ],
    },
  ],
};
