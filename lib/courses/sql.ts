import type { Course } from '../curriculum-types';
import {
  SQL_CAPSTONE_REFERENCE_QUERIES,
  SQL_CAPSTONE_TABLES,
  serializeSqlQueryPack,
} from '../sql-capstone';

export const SQL_COURSE: Course = {
  id: 'sql-relational-mastery',
  slug: 'sql-relational-mastery',
  track: 'Data, SQL & IT Operations',
  level: 'Beginner',
  title: 'SQL',
  subtitle:
    'Start from your very first SELECT query on a single table and assemble piece by piece—WHERE, NULL safety, sorting, math aliases, INNER/LEFT JOINs, GROUP BY, HAVING, CTEs, and window functions—into a SaaS revenue & retention query pack.',
  instructor: {
    name: 'Apex Academic Board',
    role: 'Curriculum Review Council',
    organization: 'Apex Academy',
  },
  thumbnailKey: 'data-cloud',
  primaryMode: 'sandbox',
  primaryRuntime: 'sql',
  capstoneTitle: 'SaaS Revenue & Retention Query Pack',
  capstoneSummary:
    'Four runnable queries against the seeded capstone tables (customers, orders, accounts, invoices) plus a 300–500-word brief with reconciliation — from a LEFT JOIN retention audit to a partitioned window leaderboard.',
  capstoneDeliverables: [
    'Q1 retention gap audit: every customer with paid_order_count (LEFT JOIN, zeros visible)',
    'Q2 regional paid revenue with WHERE/HAVING discipline and the $500 Finance reporting floor',
    'Q3 paid revenue to date per account via CTE pre-aggregation (zero-revenue accounts included)',
    'Q4 regional ROW_NUMBER() leaderboard with deterministic tie-breaker, plus a 300–500-word brief reconciling $2,500 reported to $3,160 grand paid',
  ],
  outcomes: [
    'Understand relational tables, rows, columns, and primary/foreign keys from zero',
    'Filter, clean, sort, and transform table data accurately with SQL clauses',
    'Combine multi-table schemas safely using INNER JOIN and LEFT JOIN',
    'Aggregate paid revenue and rank accounts per region using GROUP BY, CTEs, and window functions',
  ],
  modules: [
    {
      id: 'sql-m1',
      number: '01',
      title: 'What Is a Relational Table & Your First SELECT',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Meet relational databases: data organized into clean spreadsheets called tables, where every row is a record and every column is a field. Run your first `SELECT` statement selecting specific columns from `customers`.',
      keyConcepts: [
        'Tables (records in rows, attributes in columns)',
        'Basic `SELECT col1, col2 FROM table;` syntax',
        'Choosing explicit column names instead of `SELECT *`',
      ],
      architectureNote:
        'Selecting explicit columns (`name, plan`) instead of `SELECT *` keeps dashboards fast and prevents silent breakage if new columns are added later.',
      deliverableTitle: 'Select name and plan from customers in query.sql',
      deliverablePrompt:
        'Update `query.sql` to select only `name` and `plan` columns from the `customers` table.',
      acceptanceCriteria: [
        'Returns all 4 customer rows',
        'Returns strictly the 2 columns: name and plan',
        'Uses clean SELECT ... FROM customers; syntax',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 01 of 12 · First Table Query',
        diagram: {
          type: 'flow',
          title: 'How SQL Reads a Table',
          caption: 'FROM picks the table first, then SELECT chooses which columns appear in your result grid.',
          nodes: ['FROM customers', 'Pick Columns', 'Result Grid'],
        },
        sections: [
          {
            heading: 'What Is a Relational Database?',
            explanation:
              'Think of a database table like a disciplined spreadsheet tab: each vertical column holds one kind of information (`name`, `plan`, `region`), and each horizontal row holds one real customer. SQL is the language used to ask that table questions.',
          },
          {
            heading: 'Your First SELECT Statement',
            explanation:
              'Every read query starts with `SELECT` (which columns you want) and `FROM` (which table holds them), ending neatly with a semicolon `;`.',
            codeLanguage: 'sql',
            codeSnippet: 'SELECT name, plan\nFROM customers;',
          },
        ],
        liveExample: {
          title: 'Live Example: Listing Customer Names & Regions',
          description: 'Load this query to pull just `name` and `region` from `customers`.',
          code: 'SELECT name, region\nFROM customers;',
          expectedOutput: '4 rows showing only name and region columns.',
        },
        commonMistake: {
          title: 'Using `SELECT *` Everywhere',
          wrongWay: 'SELECT * FROM customers;  -- Pulls unneeded columns like internal IDs',
          rightWay: 'SELECT name, plan FROM customers;',
          whyItHappens:
            'Explicitly naming columns communicates intent and avoids accidentally leaking sensitive fields.',
        },
        tryItMission:
          'Edit `query.sql` so it selects only `name` and `plan` from `customers`.',
      },
      knowledgeChecks: [
        {
          question: "In `SELECT name, plan FROM customers;`, which keyword chooses the source table?",
          options: ["`SELECT`", "`FROM`", "`TABLE`"],
          correctIndex: 1,
          explanation: "`FROM customers` names the table; `SELECT` lists the columns.",
        },
        {
          question: "Why name columns explicitly instead of `SELECT *`?",
          options: ["It is always faster in every database", "`SELECT *` is invalid SQL", "Your result stays stable and intentional if the table gains columns"],
          correctIndex: 2,
          explanation: "`SELECT *` is valid but brittle and can leak fields you didn't mean to show.",
        },
        {
          question: "A table has columns `id, name, plan, region`. `SELECT plan, name FROM customers;` returns…",
          options: ["Columns in the order listed: plan, then name", "Columns in table order regardless", "An error, because `id` is missing"],
          correctIndex: 0,
          explanation: "The SELECT list controls which columns appear and in what order.",
        },
      ],
      hints: [
        'Write `SELECT name, plan` on the first line.',
        'Add `FROM customers;` on the second line.',
        'Do not include `id` or `region` in the SELECT list.',
      ],
      referenceSolution: `SELECT name, plan
FROM customers;`,
      sqlTables: {
        customers: [
          { id: 1, name: 'Acme Robotics', plan: 'Enterprise', region: 'NA' },
          { id: 2, name: 'Beacon Health', plan: 'Pro', region: 'EU' },
          { id: 3, name: 'Cedar Labs', plan: 'Starter', region: 'NA' },
          { id: 4, name: 'Delta Logistics', plan: 'Enterprise', region: 'APAC' },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
        {
          filename: 'schema.sql',
          language: 'sql',
          readOnly: true,
          content: 'TABLE customers (id INT, name TEXT, plan TEXT, region TEXT);',
        },
      ],
      starterCode: `-- Replace * with explicit columns name and plan
SELECT *
FROM customers;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Returns strictly name and plan columns',
          expression: 'columns.length === 2 && columns.includes("name") && columns.includes("plan")',
          expectedDescription: 'Columns equal ["name", "plan"]',
        },
        {
          id: 't2',
          label: 'Returns all 4 customer records',
          expression: 'rows.length === 4 && rows[0]?.name === "Acme Robotics"',
          expectedDescription: 'Returns 4 customer rows cleanly',
        },
      ],
    },

    {
      id: 'sql-m2',
      number: '02',
      title: 'Filtering Rows with WHERE & Comparison Operators',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Databases often store millions of rows, yet you only want paid orders or high-value purchases. Add a `WHERE` clause to filter rows before returning results.',
      keyConcepts: [
        'Filtering exact text matches with single quotes (`WHERE status = \'paid\'`)',
        'Numeric comparisons (`>=`, `>`, `<`, `!=`)',
        'Combining `SELECT` columns with `WHERE` row filters',
      ],
      architectureNote:
        'SQL evaluates `WHERE` row-by-row before displaying results—keeping text values inside single quotes like `\'paid\'` and numbers unquoted.',
      deliverableTitle: 'Filter paid orders cleanly in query.sql',
      deliverablePrompt:
        'Select `id`, `customer_id`, `status`, and `amount` from `orders` keeping only rows where `status = \'paid\'`.',
      acceptanceCriteria: [
        'Selects id, customer_id, status, and amount',
        'Excludes refunded orders cleanly',
        'Returns exactly the 4 paid order rows',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 02 of 12 · Paid Transaction Filter',
        diagram: {
          type: 'branch-decision',
          title: 'How WHERE Filters Table Rows',
          caption: 'Every row in orders is tested against the WHERE rule; only rows returning True move forward.',
          nodes: ['orders row', "status = 'paid'?", 'Keep Row', 'Drop Refunded'],
        },
        sections: [
          {
            heading: 'Filtering Exact Values with WHERE',
            explanation:
              'Place `WHERE` right after `FROM`. Notice SQL uses a single equals sign `=` for comparison (unlike Python’s `==`), and wraps text values in single quotes `\'paid\'`.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT id, amount\nFROM orders\nWHERE status = 'paid';",
          },
        ],
        liveExample: {
          title: 'Live Example: Filtering Orders >= $250',
          description: 'Run a numeric threshold filter on `orders`.',
          code: 'SELECT id, plan, amount\nFROM orders\nWHERE amount >= 250;',
          expectedOutput: 'Shows only orders with amount >= 250.',
        },
        commonMistake: {
          title: 'Using `==` or Leaving Quotes Off Strings',
          wrongWay: 'WHERE status == paid',
          rightWay: "WHERE status = 'paid'",
          whyItHappens:
            'SQL equality is a single `=`, and string values require single quotes.',
        },
        tryItMission:
          "Filter `orders` to select `id, customer_id, status, amount` where `status = 'paid'`.",
      },
      knowledgeChecks: [
        {
          question: "Which filter correctly matches paid orders?",
          options: ["`WHERE status == 'paid'`", "`WHERE status = 'paid'`", "`WHERE status = paid`"],
          correctIndex: 1,
          explanation: "SQL equality is single `=`; text values need single quotes.",
        },
        {
          question: "`WHERE amount >= 250` keeps rows where amount is…",
          options: ["Exactly 250 only", "Greater than 250, excluding 250", "250 or more"],
          correctIndex: 2,
          explanation: "`>=` includes the boundary value.",
        },
        {
          question: "Orders: 450 paid, 49 paid, 500 refunded. `WHERE status = 'paid'` returns how many rows?",
          options: ["2", "3", "1"],
          correctIndex: 0,
          explanation: "WHERE removes the refunded row before anything else happens.",
        },
      ],
      hints: [
        'Keep `SELECT id, customer_id, status, amount`.',
        'Add `WHERE status = \'paid\'` right below `FROM orders`.',
      ],
      referenceSolution: `SELECT id, customer_id, status, amount
FROM orders
WHERE status = 'paid';`,
      sqlTables: {
        orders: [
          { id: 101, customer_id: 'C1', plan: 'Enterprise', status: 'paid', amount: 450 },
          { id: 102, customer_id: 'C2', plan: 'Starter', status: 'paid', amount: 49 },
          { id: 103, customer_id: 'C3', plan: 'Enterprise', status: 'refunded', amount: 500 },
          { id: 104, customer_id: 'C4', plan: 'Pro', status: 'paid', amount: 240 },
          { id: 105, customer_id: 'C5', plan: 'Enterprise', status: 'paid', amount: 890 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT id, customer_id, status, amount
FROM orders;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Keeps only paid orders',
          expression: 'rows.length === 4 && rows.every((r) => r.status === "paid")',
          expectedDescription: 'Returns 4 paid orders and excludes refunded id 103',
        },
        {
          id: 't2',
          label: 'Includes expected columns',
          expression: 'columns.includes("id") && columns.includes("amount")',
          expectedDescription: 'Selects id, customer_id, status, amount',
        },
      ],
    },

    {
      id: 'sql-m3',
      number: '03',
      title: 'Compound Logic (AND / IN) & NULL Safety',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Real queries combine multiple rules (`AND`, `IN (...)`) and handle blank database cells properly. Learn why `column = NULL` fails and why `IS NULL` / `IS NOT NULL` is essential.',
      keyConcepts: [
        'Combining filters cleanly with `AND` and list matching with `IN (...)`',
        'Understanding SQL `NULL` (unknown/missing, never equal to anything)',
        'Checking missing values reliably via `IS NOT NULL` or `IS NULL`',
      ],
      architectureNote:
        'In SQL, `NULL` means "value unknown". Even `NULL = NULL` evaluates to False—always test missing values with `IS NULL` or `IS NOT NULL`.',
      deliverableTitle: 'Filter paid high-intent orders with verified regions',
      deliverablePrompt:
        'Select `id`, `plan`, `region`, `amount` from `orders` where `status = \'paid\'`, `plan IN (\'Enterprise\', \'Pro\')`, AND `region IS NOT NULL`.',
      acceptanceCriteria: [
        'Uses IN (\'Enterprise\', \'Pro\') cleanly',
        'Filters out NULL region rows using IS NOT NULL',
        'Excludes Starter and refunded rows',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 03 of 12 · Multi-Rule & NULL Guard',
        diagram: {
          type: 'branch-decision',
          title: 'Testing Missing Cells with IS NOT NULL',
          caption: 'Combining AND, IN, and IS NOT NULL guarantees zero corrupted blanks leak into revenue counts.',
          nodes: ['orders row', 'Paid + Pro/Ent?', 'region IS NOT NULL', 'Clean Subset'],
        },
        sections: [
          {
            heading: 'Matching Multiple Values with IN (...)',
            explanation:
              'Instead of writing long `OR` chains, pass a clean list inside `IN`: `plan IN (\'Enterprise\', \'Pro\')`.',
          },
          {
            heading: 'Why `= NULL` Never Works',
            explanation:
              'In relational databases, `NULL` represents an empty, unknown cell. You cannot compare unknown with `=` or `!=`. Always use `region IS NULL` or `region IS NOT NULL`.',
            codeLanguage: 'sql',
            codeSnippet: "WHERE status = 'paid'\n  AND plan IN ('Enterprise', 'Pro')\n  AND region IS NOT NULL;",
          },
        ],
        liveExample: {
          title: 'Live Example: Catching Missing Regions',
          description: 'See which row disappears once `IS NOT NULL` guards blank region data.',
          code: 'SELECT id, plan, region\nFROM orders\nWHERE region IS NOT NULL;',
          expectedOutput: 'Excludes id 106 where region is NULL.',
        },
        commonMistake: {
          title: 'Writing `region != NULL`',
          wrongWay: 'WHERE region != NULL  -- Always evaluates empty!',
          rightWay: 'WHERE region IS NOT NULL',
          whyItHappens:
            'Comparing anything against `NULL` with `=` or `!=` returns UNKNOWN instead of True.',
        },
        tryItMission:
          "Filter `orders` for `status = 'paid'`, `plan IN ('Enterprise', 'Pro')`, and `region IS NOT NULL`.",
      },
      knowledgeChecks: [
        {
          question: "How do you correctly test for a missing region?",
          options: ["`WHERE region = NULL`", "`WHERE region != NULL`", "`WHERE region IS NULL`"],
          correctIndex: 2,
          explanation: "NULL means “unknown”, so comparisons with `=` never match; use `IS NULL` / `IS NOT NULL`.",
        },
        {
          question: "`WHERE status = 'paid' AND plan IN ('Enterprise', 'Pro')` keeps a row only if…",
          options: ["Either condition is true", "Both conditions are true", "The plan is Enterprise and Pro at the same time"],
          correctIndex: 1,
          explanation: "`AND` requires every condition; `IN` is shorthand for “equals any of these”.",
        },
        {
          question: "A paid Pro order has `region = NULL`. Adding `AND region IS NOT NULL` to the filter above will…",
          options: ["Remove that row", "Keep it, because it is paid", "Error, because NULL can't be filtered"],
          correctIndex: 0,
          explanation: "The row fails the third condition, so AND excludes it — which is why NULL-region exclusions must be counted, not silent.",
        },
      ],
      hints: [
        'Filter `status = \'paid\'` first.',
        'Add `AND plan IN (\'Enterprise\', \'Pro\')`.',
        'Add `AND region IS NOT NULL`.',
      ],
      referenceSolution: `SELECT id, plan, region, amount
FROM orders
WHERE status = 'paid'
  AND plan IN ('Enterprise', 'Pro')
  AND region IS NOT NULL;`,
      sqlTables: {
        orders: [
          { id: 101, plan: 'Enterprise', region: 'NA', status: 'paid', amount: 450 },
          { id: 102, plan: 'Starter', region: 'EU', status: 'paid', amount: 49 },
          { id: 103, plan: 'Enterprise', region: 'NA', status: 'refunded', amount: 500 },
          { id: 104, plan: 'Pro', region: 'EU', status: 'paid', amount: 240 },
          { id: 105, plan: 'Enterprise', region: 'APAC', status: 'paid', amount: 890 },
          { id: 106, plan: 'Pro', region: null, status: 'paid', amount: 210 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT id, plan, region, amount
FROM orders
WHERE status = 'paid';`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Matches only paid Enterprise and Pro rows with non-null region',
          expression: 'rows.length === 3 && rows.every((r) => r.region !== null && (r.plan === "Enterprise" || r.plan === "Pro"))',
          expectedDescription: 'Returns ids 101, 104, 105 cleanly',
        },
        {
          id: 't2',
          label: 'Excludes NULL region row (id 106) and Starter (id 102)',
          expression: '!rows.some((r) => r.id === 106 || r.id === 102 || r.id === 103)',
          expectedDescription: 'Drops NULL region, Starter, and refunded rows',
        },
      ],
    },

    {
      id: 'sql-m4',
      number: '04',
      title: 'Sorting, Deduplicating & Top-N Slicing (ORDER BY, DISTINCT, LIMIT)',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Executives rarely want 10,000 unsorted rows—they want the **top 2 highest paid orders** in clean descending order. Master `ORDER BY`, `DESC`, `LIMIT`, and `DISTINCT`.',
      keyConcepts: [
        'Sorting cleanly with `ORDER BY col DESC` (largest first) or `ASC`',
        'Taking top results with `LIMIT N`',
        'Removing duplicate rows with `SELECT DISTINCT`',
      ],
      architectureNote:
        'Never use `LIMIT` without `ORDER BY`—without sorting, "top 2" just grabs whichever rows happen to sit first on disk.',
      deliverableTitle: 'Return top 2 paid orders >= $200 sorted descending',
      deliverablePrompt:
        'Select `id`, `customer_id`, `plan`, `amount` from `orders` where `status = \'paid\'` AND `amount >= 200`, ordered by `amount DESC`, keeping only the top `LIMIT 2` rows.',
      acceptanceCriteria: [
        'Filters strictly for paid orders >= $200',
        'Orders descending with $890 first',
        'Slices cleanly to 2 rows using LIMIT 2',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 04 of 12 · Top-N Leaderboard Query',
        diagram: {
          type: 'flow',
          title: 'Order of Execution: Filter -> Sort -> Slice',
          caption: 'SQL filters rows via WHERE, sorts via ORDER BY amount DESC, then slices the top 2 via LIMIT.',
          nodes: ['WHERE Paid >= 200', 'ORDER BY amount DESC', 'LIMIT 2'],
        },
        sections: [
          {
            heading: 'Sorting Results with ORDER BY',
            explanation:
              'By default, `ORDER BY amount ASC` sorts smallest-to-largest (`A -> Z`). Add `DESC` (`ORDER BY amount DESC`) to put the largest deals right at the top.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT id, amount\nFROM orders\nWHERE status = 'paid'\nORDER BY amount DESC\nLIMIT 2;",
          },
        ],
        liveExample: {
          title: 'Live Example: Unique Active Plans',
          description: 'Use `SELECT DISTINCT` to list each unique plan only once.',
          code: 'SELECT DISTINCT plan\nFROM orders\nORDER BY plan ASC;',
          expectedOutput: 'Lists Enterprise, Pro, Starter cleanly once each.',
        },
        commonMistake: {
          title: 'Putting `LIMIT` Before `ORDER BY`',
          wrongWay: 'SELECT id, amount FROM orders LIMIT 2 ORDER BY amount DESC;',
          rightWay: 'SELECT id, amount FROM orders ORDER BY amount DESC LIMIT 2;',
          whyItHappens:
            'In SQL syntax, `LIMIT` always belongs at the very end after sorting is complete.',
        },
        tryItMission:
          "Filter `orders` for `status = 'paid' AND amount >= 200`, sort `ORDER BY amount DESC`, and add `LIMIT 2`.",
      },
      knowledgeChecks: [
        {
          question: "Why must `LIMIT 2` follow `ORDER BY amount DESC` for a top-2 report?",
          options: ["LIMIT only works after ORDER BY syntactically", "Without ORDER BY, “top” is undefined — you get any 2 rows", "ORDER BY makes LIMIT return more rows"],
          correctIndex: 1,
          explanation: "Databases don't guarantee row order; sorting defines what “top” means.",
        },
        {
          question: "`SELECT DISTINCT plan FROM orders;` returns…",
          options: ["One row per order, duplicates removed from display only", "The most common plan", "Each different plan value once"],
          correctIndex: 2,
          explanation: "DISTINCT collapses duplicate values in the result.",
        },
        {
          question: "Two paid orders tie at $500 and you `ORDER BY amount DESC LIMIT 1`. The result is…",
          options: ["Whichever tied row the engine returns first — not deterministic without a tie-breaker", "Always the lower order id", "Both rows, because ties override LIMIT"],
          correctIndex: 0,
          explanation: "Add a second sort key (e.g. `order_id ASC`) to make top-N repeatable.",
        },
      ],
      hints: [
        'Use `WHERE status = \'paid\' AND amount >= 200`.',
        'Sort with `ORDER BY amount DESC`.',
        'Add `LIMIT 2` on the final line.',
      ],
      referenceSolution: `SELECT id, customer_id, plan, amount
FROM orders
WHERE status = 'paid' AND amount >= 200
ORDER BY amount DESC
LIMIT 2;`,
      sqlTables: {
        orders: [
          { id: 101, customer_id: 'C1', plan: 'Enterprise', status: 'paid', amount: 450 },
          { id: 102, customer_id: 'C2', plan: 'Starter', status: 'paid', amount: 49 },
          { id: 103, customer_id: 'C3', plan: 'Enterprise', status: 'refunded', amount: 500 },
          { id: 104, customer_id: 'C4', plan: 'Pro', status: 'paid', amount: 240 },
          { id: 105, customer_id: 'C5', plan: 'Enterprise', status: 'paid', amount: 890 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT id, customer_id, plan, amount
FROM orders
WHERE status = 'paid'
ORDER BY id ASC;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Returns strictly top 2 highest paid orders >= $200',
          expression: 'rows.length === 2 && rows[0]?.amount === 890 && rows[1]?.amount === 450',
          expectedDescription: 'Orders [890, 450] and limits to 2 rows',
        },
        {
          id: 't2',
          label: 'Excludes refunded row (id 103)',
          expression: '!rows.some((r) => r.id === 103)',
          expectedDescription: 'Excludes refunded $500 row',
        },
      ],
    },

    {
      id: 'sql-m5',
      number: '05',
      title: 'Calculated Columns & Readable Aliases (AS, ROUND)',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'SQL can compute new values right inside `SELECT`—like subtracting discounts (`amount - discount`), guarding missing discounts with `COALESCE(discount, 0)`, and renaming columns cleanly with `AS net_revenue`.',
      keyConcepts: [
        'Inline column arithmetic (`amount - discount`)',
        'Naming calculated columns cleanly with `AS alias_name`',
        'Replacing NULL numbers safely using `COALESCE(discount, 0)`',
      ],
      architectureNote:
        'Giving calculated expressions clean snake_case aliases (`AS net_amount`) keeps reports self-explanatory and easy to chart.',
      deliverableTitle: 'Compute net_amount and tax_estimate per invoice',
      deliverablePrompt:
        'Select `invoice_id`, `customer`, `amount - discount AS net_amount` from `invoices` where `paid = 1`, sorted by `net_amount DESC`.',
      acceptanceCriteria: [
        'Computes net_amount cleanly as amount - discount',
        'Filters strictly for paid = 1 invoices',
        'Sorts descending by net_amount',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 05 of 12 · Net Revenue Calculator',
        diagram: {
          type: 'flow',
          title: 'Transforming Columns Inside SELECT',
          caption: 'Compute net revenue directly in SQL and give the expression a clean name using AS.',
          nodes: ['amount - discount', 'AS net_amount', 'ORDER BY DESC'],
        },
        sections: [
          {
            heading: 'Column Math & Aliases (`AS`)',
            explanation:
              'Write expressions like `amount - discount` directly inside `SELECT`, and follow them with `AS net_amount` so your output table has a clean column header instead of an ugly formula.',
            codeLanguage: 'sql',
            codeSnippet: 'SELECT invoice_id, amount - discount AS net_amount\nFROM invoices\nWHERE paid = 1;',
          },
        ],
        liveExample: {
          title: 'Live Example: Rounding Tax Calculations',
          description: 'See how `ROUND(..., 2) AS estimated_tax` keeps numbers tidy.',
          code: 'SELECT invoice_id, ROUND(amount * 0.08, 2) AS estimated_tax\nFROM invoices\nWHERE paid = 1;',
          expectedOutput: 'Shows clean 2-decimal tax column named estimated_tax.',
        },
        commonMistake: {
          title: 'Omitting `AS` Alias on Calculated Columns',
          wrongWay: 'SELECT amount - discount FROM invoices;',
          rightWay: 'SELECT amount - discount AS net_amount FROM invoices;',
          whyItHappens:
            'Charts and BI dashboards need clean predictable column names to bind fields properly.',
        },
        tryItMission:
          'Select `invoice_id`, `customer`, and `amount - discount AS net_amount` from `invoices` where `paid = 1`, ordered by `net_amount DESC`.',
      },
      knowledgeChecks: [
        {
          question: "In `SELECT amount - discount AS net_amount FROM invoices`, `AS net_amount`…",
          options: ["Renames the column in the table", "Gives the calculated result a readable name", "Filters out rows without discounts"],
          correctIndex: 1,
          explanation: "Aliases label output; they don't change stored data.",
        },
        {
          question: "An invoice has `amount = 500`, `discount = NULL`. `amount - discount` equals…",
          options: ["500", "0", "NULL"],
          correctIndex: 2,
          explanation: "Arithmetic with NULL produces NULL — one reason missing discounts must be handled deliberately.",
        },
        {
          question: "You alias `amount - discount AS net_amount`. Where can you sort by it?",
          options: ["`ORDER BY net_amount DESC`", "`WHERE net_amount > 100`", "`FROM net_amount`"],
          correctIndex: 0,
          explanation: "Aliases are available to ORDER BY; WHERE runs before the alias exists.",
        },
      ],
      hints: [
        'Write `amount - discount AS net_amount` in your SELECT list.',
        'Filter with `WHERE paid = 1`.',
        'Sort with `ORDER BY net_amount DESC`.',
      ],
      referenceSolution: `SELECT invoice_id, customer, amount - discount AS net_amount
FROM invoices
WHERE paid = 1
ORDER BY net_amount DESC;`,
      sqlTables: {
        invoices: [
          { invoice_id: 'INV-1', customer: 'Acme', amount: 500, discount: 50, paid: 1 },
          { invoice_id: 'INV-2', customer: 'Beacon', amount: 300, discount: 0, paid: 1 },
          { invoice_id: 'INV-3', customer: 'Cedar', amount: 800, discount: 100, paid: 0 },
          { invoice_id: 'INV-4', customer: 'Delta', amount: 700, discount: 120, paid: 1 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT invoice_id, customer, amount
FROM invoices;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes net_amount cleanly with alias',
          expression: 'columns.includes("net_amount") && rows.length === 3',
          expectedDescription: 'Includes net_amount column across 3 paid invoices',
        },
        {
          id: 't2',
          label: 'Sorts highest net_amount ($580 Delta) first',
          expression: 'rows[0]?.net_amount === 580 && rows[2]?.net_amount === 300',
          expectedDescription: 'Orders [580, 450, 300] descending',
        },
      ],
    },

    {
      id: 'sql-m6',
      number: '06',
      title: 'Connecting Tables with INNER JOIN',
      durationMinutes: 35,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Real databases split customer profiles (`customers`) and transactions (`orders`) into separate tables so customer names are never duplicated on every order. Snap them together using `INNER JOIN ... ON`.',
      keyConcepts: [
        'Primary keys (`customers.id`) vs foreign keys (`orders.customer_id`)',
        'Qualifying shared columns with table aliases (`c.name`, `o.amount`)',
        'Matching only rows that exist in BOTH tables via `INNER JOIN`',
      ],
      architectureNote:
        'Using short readable aliases (`customers AS c`, `orders AS o`) keeps joined queries concise and avoids ambiguous column name errors.',
      deliverableTitle: 'Join customers and orders via INNER JOIN',
      deliverablePrompt:
        'Select `c.name`, `c.region`, and `o.amount` joining `customers AS c` with `orders AS o` ON `c.id = o.customer_id`, ordered by `o.amount DESC`.',
      acceptanceCriteria: [
        'Uses INNER JOIN connecting c.id = o.customer_id',
        'Returns c.name, c.region, and o.amount cleanly',
        'Orders descending by o.amount',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 06 of 12 · Relational Table Connector',
        diagram: {
          type: 'table-join',
          title: 'Linking Customers to Orders via Keys',
          caption: 'INNER JOIN keeps rows where c.id matches o.customer_id across both tables.',
          nodes: ['customers (c)', 'id = C1', 'orders (o)', 'Acme + $600'],
        },
        sections: [
          {
            heading: 'Why Databases Split Tables',
            explanation:
              'If Acme Robotics places 500 orders and changes its company name, storing the name in one `customers` table means updating just ONE row instead of 500 order rows. `orders` simply keeps a reference ID (`customer_id`).',
            codeLanguage: 'sql',
            codeSnippet: 'SELECT c.name, o.amount\nFROM customers AS c\nINNER JOIN orders AS o ON c.id = o.customer_id;',
          },
        ],
        liveExample: {
          title: 'Live Example: Joining Customer Regions & Amounts',
          description: 'See how `INNER JOIN` pairs `C1 -> Acme Robotics` and `C2 -> Beacon Health`.',
          code: 'SELECT c.name, c.region, o.amount\nFROM customers AS c\nINNER JOIN orders AS o ON c.id = o.customer_id\nORDER BY o.amount DESC;',
          expectedOutput: 'Returns 2 matched rows (Cedar Labs has no order so INNER JOIN skips it).',
        },
        commonMistake: {
          title: 'Forgetting the `ON` Join Condition',
          wrongWay: 'INNER JOIN orders  -- Unmatched Cartesian explosion!',
          rightWay: 'INNER JOIN orders AS o ON c.id = o.customer_id',
          whyItHappens:
            'Without `ON`, SQL does not know which customer belongs to which order.',
        },
        tryItMission:
          'Write an `INNER JOIN` combining `customers AS c` and `orders AS o` on `c.id = o.customer_id`, sorted by `o.amount DESC`.',
      },
      knowledgeChecks: [
        {
          question: "`customers` joined to `orders` with `INNER JOIN … ON c.id = o.customer_id`. A customer with 0 orders…",
          options: ["Appears once with NULL amount", "Does not appear at all", "Appears with amount 0"],
          correctIndex: 1,
          explanation: "INNER JOIN keeps only matches on both sides — the retention-audit trap.",
        },
        {
          question: "Why store customers and orders in separate tables?",
          options: ["So each fact is stored once and joined when needed, instead of repeating customer details on every order", "Because SQL cannot query one big table", "To make queries shorter"],
          correctIndex: 0,
          explanation: "Splitting by entity avoids duplicated, contradicting copies.",
        },
        {
          question: "Scenario: Acme has 3 orders, Beacon has 1. `INNER JOIN` on customer id returns how many Acme rows?",
          options: ["1, with amounts combined", "3, one per matching order", "0, because duplicates are removed"],
          correctIndex: 1,
          explanation: "Joins multiply rows per match (fan-out) — summing after a join needs care.",
        },
      ],
      hints: [
        'Alias `customers AS c` and `orders AS o`.',
        'Join `ON c.id = o.customer_id`.',
        'Sort `ORDER BY o.amount DESC`.',
      ],
      referenceSolution: `SELECT c.name, c.region, o.amount
FROM customers AS c
INNER JOIN orders AS o ON c.id = o.customer_id
ORDER BY o.amount DESC;`,
      sqlTables: {
        customers: [
          { id: 'C1', name: 'Acme Robotics', region: 'NA' },
          { id: 'C2', name: 'Beacon Health', region: 'EU' },
          { id: 'C3', name: 'Cedar Labs', region: 'NA' },
        ],
        orders: [
          { order_id: 1, customer_id: 'C1', amount: 600 },
          { order_id: 2, customer_id: 'C2', amount: 320 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT name, region
FROM customers;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Matches both customers who placed orders',
          expression: 'rows.length === 2 && rows[0]?.name === "Acme Robotics" && rows[0]?.amount === 600',
          expectedDescription: 'Returns Acme ($600) then Beacon ($320)',
        },
        {
          id: 't2',
          label: 'Excludes unmatched Cedar Labs cleanly',
          expression: '!rows.some((r) => r.name === "Cedar Labs")',
          expectedDescription: 'INNER JOIN drops zero-order accounts',
        },
      ],
    },

    {
      id: 'sql-m7',
      number: '07',
      title: 'Preserving Unmatched Records with LEFT JOIN',
      durationMinutes: 35,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'In Lesson 06, `Cedar Labs` vanished because they had 0 orders. When auditing customer retention or churn risk, disappearing accounts are the exact ones you need to see! Switch to `LEFT JOIN`.',
      keyConcepts: [
        'Keeping every row from the left table (`customers`) via `LEFT JOIN`',
        'Why unmatched right-table columns appear cleanly as `NULL`',
        'Spotting silent conversion back to `INNER JOIN` via `WHERE` mistakes',
      ],
      architectureNote:
        'Never add `WHERE o.amount > 0` after a `LEFT JOIN` unless you intend to drop unmatched `NULL` rows back out!',
      deliverableTitle: 'Preserve zero-order customers via LEFT JOIN',
      deliverablePrompt:
        'Select `c.name`, `c.region`, and `o.amount` starting from `customers AS c` and using `LEFT JOIN orders AS o ON c.id = o.customer_id`, ordered by `c.name ASC`.',
      acceptanceCriteria: [
        'Returns all 3 customers including Cedar Labs',
        'Shows NULL amount for Cedar Labs cleanly',
        'Sorts alphabetically by c.name ASC',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 07 of 12 · Zero-Order Churn Audit',
        diagram: {
          type: 'table-join',
          title: 'LEFT JOIN Keeps All Left Rows',
          caption: 'Even when orders has no matching row for C3 (Cedar Labs), LEFT JOIN keeps the customer with amount = NULL.',
          nodes: ['All customers (c)', 'id = C3', 'orders (o)', 'Cedar + NULL'],
        },
        sections: [
          {
            heading: 'INNER JOIN vs LEFT JOIN',
            explanation:
              'Think of `LEFT JOIN` as saying: "Keep EVERY customer on the left, attach matching orders if they exist, and leave order cells `NULL` if none exist."',
            codeLanguage: 'sql',
            codeSnippet: 'SELECT c.name, c.region, o.amount\nFROM customers AS c\nLEFT JOIN orders AS o ON c.id = o.customer_id\nORDER BY c.name ASC;',
          },
        ],
        liveExample: {
          title: 'Live Example: Finding Unpaid Accounts',
          description: 'See Cedar Labs appear in row 3 with an empty `NULL` amount cell.',
          code: 'SELECT c.name, o.amount\nFROM customers AS c\nLEFT JOIN orders AS o ON c.id = o.customer_id\nORDER BY c.name ASC;',
          expectedOutput: '3 rows: Acme (600), Beacon (320), Cedar (NULL).',
        },
        commonMistake: {
          title: 'Accidentally Canceling a LEFT JOIN with WHERE',
          wrongWay: 'LEFT JOIN orders AS o ON c.id = o.customer_id\nWHERE o.amount > 0  -- Drops NULLs!',
          rightWay: 'LEFT JOIN orders AS o ON c.id = o.customer_id',
          whyItHappens:
            'Filtering `o.amount > 0` fails on `NULL` rows, silently turning your `LEFT JOIN` back into an `INNER JOIN`.',
        },
        tryItMission:
          'Switch to `LEFT JOIN` on `customers AS c` and `orders AS o` ordered by `c.name ASC`.',
      },
      knowledgeChecks: [
        {
          question: "In a `LEFT JOIN`, a customer with no orders shows `o.amount` as…",
          options: ["0", "The previous customer's amount", "NULL"],
          correctIndex: 2,
          explanation: "Unmatched right-side columns are filled with NULL; the left row survives.",
        },
        {
          question: "Scenario: you LEFT JOIN orders, then add `WHERE o.status = 'paid'`. Zero-order customers…",
          options: ["Disappear — the WHERE rejects their NULL status, cancelling the LEFT JOIN", "Stay, because LEFT JOIN already ran", "Stay with status shown as 'paid'"],
          correctIndex: 0,
          explanation: "Put the status condition in the `ON` clause to keep unmatched customers.",
        },
        {
          question: "To count orders per customer including zeros, the safe count is…",
          options: ["`COUNT(*)`", "`COUNT(o.order_id)`", "`SUM(o.order_id)`"],
          correctIndex: 1,
          explanation: "`COUNT(*)` counts the preserved NULL row as 1; counting the joined key gives a true 0.",
        },
      ],
      hints: [
        'Replace `INNER JOIN` with `LEFT JOIN`.',
        'Select `c.name, c.region, o.amount`.',
        'Order by `c.name ASC`.',
      ],
      referenceSolution: `SELECT c.name, c.region, o.amount
FROM customers AS c
LEFT JOIN orders AS o ON c.id = o.customer_id
ORDER BY c.name ASC;`,
      sqlTables: {
        customers: [
          { id: 'C1', name: 'Acme Robotics', region: 'NA' },
          { id: 'C2', name: 'Beacon Health', region: 'EU' },
          { id: 'C3', name: 'Cedar Labs', region: 'NA' },
        ],
        orders: [
          { order_id: 1, customer_id: 'C1', amount: 600 },
          { order_id: 2, customer_id: 'C2', amount: 320 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT c.name, c.region, o.amount
FROM customers AS c
INNER JOIN orders AS o ON c.id = o.customer_id
ORDER BY c.name ASC;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Preserves zero-order account Cedar Labs',
          expression: 'rows.length === 3 && rows.some((r) => r.name === "Cedar Labs" && r.amount === null)',
          expectedDescription: 'Includes Cedar Labs with NULL amount',
        },
        {
          id: 't2',
          label: 'Sorts alphabetically by customer name',
          expression: 'rows[0]?.name === "Acme Robotics" && rows[2]?.name === "Cedar Labs"',
          expectedDescription: 'Orders Acme -> Beacon -> Cedar',
        },
      ],
    },

    {
      id: 'sql-m8',
      number: '08',
      title: 'Summarizing Whole Tables (COUNT, SUM, AVG)',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Aggregate functions collapse many individual transaction rows into a single executive summary row—counting orders (`COUNT(*)`), totaling revenue (`SUM(amount)`), and computing averages (`AVG(amount)`).',
      keyConcepts: [
        '`COUNT(*)` vs `SUM(col)` vs `AVG(col)`',
        'Combining `WHERE status = \'paid\'` BEFORE aggregating',
        'Aliasing executive summary columns clearly',
      ],
      architectureNote:
        'Always filter out refunds in `WHERE` before computing `SUM()` or `AVG()`, otherwise failed payments inflate your revenue report.',
      deliverableTitle: 'Compute paid order count, total revenue, and average order value',
      deliverablePrompt:
        'Query `orders` where `status = \'paid\'` to output one summary row with `COUNT(*) AS paid_orders`, `SUM(amount) AS total_revenue`, and `AVG(amount) AS avg_order`.',
      acceptanceCriteria: [
        'Excludes refunded orders before aggregating',
        'Returns 1 summary row with paid_orders, total_revenue, and avg_order',
        'Matches paid_orders = 4 and total_revenue = 1450',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 08 of 12 · Executive Totals Summary',
        diagram: {
          type: 'flow',
          title: 'Collapsing Rows into Summary Metrics',
          caption: 'WHERE drops refunded transactions first; COUNT, SUM, and AVG condense the remaining rows into KPIs.',
          nodes: ['WHERE paid', 'COUNT / SUM / AVG', '1 KPI Row'],
        },
        sections: [
          {
            heading: 'Aggregate Functions',
            explanation:
              'Unlike row-level columns (`id`, `amount`), aggregate functions look across all filtered rows at once and return a single number.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT COUNT(*) AS paid_orders, SUM(amount) AS total_revenue\nFROM orders\nWHERE status = 'paid';",
          },
        ],
        liveExample: {
          title: 'Live Example: Counting Total Orders',
          description: 'Collapse the whole table into a single count and sum.',
          code: "SELECT COUNT(*) AS paid_orders, SUM(amount) AS total_revenue\nFROM orders\nWHERE status = 'paid';",
          expectedOutput: '1 row: paid_orders=4, total_revenue=1450.',
        },
        commonMistake: {
          title: 'Forgetting to Filter Refunded Rows Before SUM()',
          wrongWay: 'SELECT SUM(amount) FROM orders;  -- Includes refunded $900!',
          rightWay: "SELECT SUM(amount) FROM orders WHERE status = 'paid';",
          whyItHappens:
            'Aggregates sum every row unless `WHERE` removes canceled or refunded records first.',
        },
        tryItMission:
          'Select `COUNT(*) AS paid_orders`, `SUM(amount) AS total_revenue`, and `AVG(amount) AS avg_order` for paid orders.',
      },
      knowledgeChecks: [
        {
          question: "Calculating revenue with `SUM(amount)`: refunded rows must be removed…",
          options: ["After SUM, by subtracting them in the brief", "In `WHERE`, before aggregation", "Never — SUM ignores refunds automatically"],
          correctIndex: 1,
          explanation: "Aggregates include every row WHERE lets through.",
        },
        {
          question: "`COUNT(*)` vs `COUNT(order_id)` after a LEFT JOIN differ because…",
          options: ["They never differ", "`COUNT(*)` counts preserved unmatched rows; `COUNT(order_id)` skips NULLs", "`COUNT(order_id)` counts distinct orders"],
          correctIndex: 1,
          explanation: "COUNT(column) ignores NULL values in that column.",
        },
        {
          question: "Paid amounts: 400, 350, 520, 180. `AVG(amount)` over paid rows is…",
          options: ["362.5", "1450", "435"],
          correctIndex: 0,
          explanation: "AVG = SUM ÷ COUNT of the filtered rows (1450 ÷ 4); including a refunded 900 would inflate both.",
        },
      ],
      hints: [
        'Select `COUNT(*) AS paid_orders, SUM(amount) AS total_revenue, AVG(amount) AS avg_order`.',
        'Add `WHERE status = \'paid\'`.',
      ],
      referenceSolution: `SELECT COUNT(*) AS paid_orders,
  SUM(amount) AS total_revenue,
  AVG(amount) AS avg_order
FROM orders
WHERE status = 'paid';`,
      sqlTables: {
        orders: [
          { id: 1, region: 'NA', status: 'paid', amount: 400 },
          { id: 2, region: 'NA', status: 'paid', amount: 350 },
          { id: 3, region: 'EU', status: 'paid', amount: 520 },
          { id: 4, region: 'APAC', status: 'paid', amount: 180 },
          { id: 5, region: 'APAC', status: 'refunded', amount: 900 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT COUNT(*) AS paid_orders
FROM orders;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Excludes refunded $900 row from total_revenue',
          expression: 'rows.length === 1 && rows[0]?.paid_orders === 4 && rows[0]?.total_revenue === 1450',
          expectedDescription: 'paid_orders = 4 and total_revenue = 1450',
        },
        {
          id: 't2',
          label: 'Computes accurate average order value',
          expression: 'rows[0]?.avg_order === 362.5',
          expectedDescription: 'avg_order equals 362.5',
        },
      ],
    },

    {
      id: 'sql-m9',
      number: '09',
      title: 'Bucketing Aggregates with GROUP BY',
      durationMinutes: 35,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Now split that overall company sum by region (`NA`, `EU`, `APAC`) using `GROUP BY region`—turning flat logs into a regional revenue breakdown.',
      keyConcepts: [
        'Grouping rows into buckets before aggregating (`GROUP BY region`)',
        'Matching non-aggregated SELECT columns to `GROUP BY`',
        'Ordering grouped results by aggregated alias (`ORDER BY total_revenue DESC`)',
      ],
      architectureNote:
        'Every non-aggregate column in your `SELECT` list belongs in `GROUP BY` so the grouping key is 100% unambiguous.',
      deliverableTitle: 'Compute paid order_count and total_revenue per region',
      deliverablePrompt:
        'Query `orders` where `status = \'paid\'`, grouping by `region`, selecting `region`, `COUNT(*) AS order_count`, and `SUM(amount) AS total_revenue`, ordered by `total_revenue DESC`.',
      acceptanceCriteria: [
        'Groups paid orders cleanly across NA, EU, and APAC',
        'Excludes refunded APAC transaction',
        'Orders NA ($750) -> EU ($520) -> APAC ($180)',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 09 of 12 · Regional Revenue Buckets',
        diagram: {
          type: 'dict-map',
          title: 'How GROUP BY Splits Aggregates by Bucket',
          caption: 'Rows sharing the same region are grouped together before COUNT and SUM summarize each bucket.',
          nodes: ["region = 'NA'", '2 paid | $750', "region = 'EU'", '1 paid | $520'],
        },
        sections: [
          {
            heading: 'Grouping Rows into Buckets',
            explanation:
              '`GROUP BY region` creates one mini-bucket per region (`NA`, `EU`, `APAC`) and runs `COUNT(*)` and `SUM(amount)` separately inside each bucket.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT region, SUM(amount) AS total_revenue\nFROM orders\nWHERE status = 'paid'\nGROUP BY region;",
          },
        ],
        liveExample: {
          title: 'Live Example: Orders per Region',
          description: 'Inspect order count per region cleanly.',
          code: "SELECT region, COUNT(*) AS order_count\nFROM orders\nWHERE status = 'paid'\nGROUP BY region;",
          expectedOutput: 'NA (2), EU (1), APAC (1).',
        },
        commonMistake: {
          title: 'Forgetting `GROUP BY` When Mixing Columns & Aggregates',
          wrongWay: "SELECT region, SUM(amount) FROM orders;  -- Missing GROUP BY region!",
          rightWay: "SELECT region, SUM(amount) FROM orders GROUP BY region;",
          whyItHappens:
            'SQL needs `GROUP BY` to know how to split `SUM(amount)` across distinct regions.',
        },
        tryItMission:
          "Aggregate `region`, `COUNT(*) AS order_count`, and `SUM(amount) AS total_revenue` for paid orders grouped by `region`.",
      },
      knowledgeChecks: [
        {
          question: "`SELECT region, SUM(amount) FROM orders` (paid only) needs which clause to get one row per region?",
          options: ["`ORDER BY region`", "`LIMIT region`", "`GROUP BY region`"],
          correctIndex: 2,
          explanation: "GROUP BY defines the buckets each aggregate is computed over.",
        },
        {
          question: "Scenario: paid orders NA 400, NA 350, EU 520. `GROUP BY region` with `SUM(amount)` returns…",
          options: ["NA 750, EU 520", "One row: 1270", "NA 400, NA 350, EU 520"],
          correctIndex: 0,
          explanation: "Rows collapse into one result row per bucket.",
        },
        {
          question: "A paid order has `region = NULL`. In a `GROUP BY region` report it…",
          options: ["Is dropped automatically", "Forms its own NULL bucket unless you filter it", "Is added to the largest region"],
          correctIndex: 1,
          explanation: "NULL groups together — decide explicitly whether to report or exclude it, and count the exclusion.",
        },
      ],
      hints: [
        'Filter `WHERE status = \'paid\'` before grouping.',
        'Add `GROUP BY region`.',
        'Sort `ORDER BY total_revenue DESC`.',
      ],
      referenceSolution: `SELECT region, COUNT(*) AS order_count, SUM(amount) AS total_revenue
FROM orders
WHERE status = 'paid'
GROUP BY region
ORDER BY total_revenue DESC;`,
      sqlTables: {
        orders: [
          { id: 1, region: 'NA', status: 'paid', amount: 400 },
          { id: 2, region: 'NA', status: 'paid', amount: 350 },
          { id: 3, region: 'EU', status: 'paid', amount: 520 },
          { id: 4, region: 'APAC', status: 'paid', amount: 180 },
          { id: 5, region: 'APAC', status: 'refunded', amount: 900 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT region, COUNT(*) AS order_count
FROM orders
WHERE status = 'paid'
GROUP BY region;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Returns 3 regional buckets sorted by revenue',
          expression: 'rows.length === 3 && rows[0]?.region === "NA" && rows[0]?.total_revenue === 750',
          expectedDescription: 'Returns NA ($750), EU ($520), APAC ($180)',
        },
        {
          id: 't2',
          label: 'Counts paid orders per region accurately',
          expression: 'rows[0]?.order_count === 2 && rows[2]?.total_revenue === 180',
          expectedDescription: 'NA has 2 orders; APAC excludes refunded $900',
        },
      ],
    },

    {
      id: 'sql-m10',
      number: '10',
      title: 'Filtering Summarized Groups with HAVING',
      durationMinutes: 35,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        '`WHERE` filters individual rows *before* grouping; `HAVING` filters whole buckets *after* grouping! Keep only high-performing regions whose total paid revenue reaches at least `$500`.',
      keyConcepts: [
        'Pre-aggregation row filter (`WHERE`) vs post-aggregation bucket filter (`HAVING`)',
        'Filtering on aggregate conditions (`HAVING SUM(amount) >= 500`)',
        'Combining `WHERE`, `GROUP BY`, `HAVING`, and `ORDER BY` in exact order',
      ],
      architectureNote:
        'Memory shortcut: `WHERE` runs before `GROUP BY` (on raw rows); `HAVING` runs after `GROUP BY` (on grouped totals).',
      deliverableTitle: 'Add HAVING SUM(amount) >= 500 to regional revenue report',
      deliverablePrompt:
        'Select `region`, `COUNT(*) AS order_count`, and `SUM(amount) AS total_revenue` from paid `orders`, grouped by `region`, keeping only regions `HAVING SUM(amount) >= 500`, ordered by `total_revenue DESC`.',
      acceptanceCriteria: [
        'Excludes refunded orders via WHERE before grouping',
        'Drops APAC ($180) via HAVING SUM(amount) >= 500',
        'Returns NA ($750) then EU ($520)',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 10 of 12 · High-Value Region Filter',
        diagram: {
          type: 'flow',
          title: 'WHERE vs HAVING Pipeline Order',
          caption: 'WHERE filters rows first; GROUP BY sums buckets; HAVING drops small buckets afterward.',
          nodes: ['WHERE paid', 'GROUP BY region', 'HAVING SUM >= 500'],
        },
        sections: [
          {
            heading: 'Why SQL Needs Both WHERE and HAVING',
            explanation:
              'You cannot write `WHERE SUM(amount) >= 500` because sums do not exist yet when `WHERE` runs on single rows! `HAVING` runs right after `GROUP BY` specifically to filter aggregated totals.',
            codeLanguage: 'sql',
            codeSnippet: "WHERE status = 'paid'\nGROUP BY region\nHAVING SUM(amount) >= 500",
          },
        ],
        liveExample: {
          title: 'Live Example: Filtering Groups by Count',
          description: 'See how `HAVING COUNT(*) >= 2` keeps only multi-order regions.',
          code: "SELECT region, COUNT(*) AS order_count\nFROM orders\nWHERE status = 'paid'\nGROUP BY region\nHAVING COUNT(*) >= 2;",
          expectedOutput: 'Returns only NA (order_count = 2).',
        },
        commonMistake: {
          title: 'Putting `SUM(amount)` Inside `WHERE`',
          wrongWay: 'WHERE SUM(amount) >= 500  -- Aggregate not valid in WHERE!',
          rightWay: 'GROUP BY region HAVING SUM(amount) >= 500',
          whyItHappens:
            'Aggregates only exist after `GROUP BY` creates the grouped buckets.',
        },
        tryItMission:
          'Filter paid `orders`, group by `region`, apply `HAVING SUM(amount) >= 500`, and sort descending.',
      },
      knowledgeChecks: [
        {
          question: "Which clause filters groups *after* `SUM(amount)` is computed?",
          options: ["`WHERE`", "`HAVING`", "`LIMIT`"],
          correctIndex: 1,
          explanation: "WHERE filters rows before grouping; HAVING filters the grouped results.",
        },
        {
          question: "`WHERE SUM(amount) >= 500` fails because…",
          options: ["SUM cannot be compared to 500", "500 needs quotes", "WHERE runs before grouping, so the sum doesn't exist yet"],
          correctIndex: 2,
          explanation: "Aggregate conditions belong in HAVING.",
        },
        {
          question: "Scenario: regional paid totals NA 1500, EU 1000, APAC 450. `HAVING SUM(amount) >= 500` returns…",
          options: ["NA and EU", "All three regions", "Only NA"],
          correctIndex: 0,
          explanation: "APAC falls below the floor — and a good brief says what the floor means and where APAC went.",
        },
      ],
      hints: [
        'Keep `WHERE status = \'paid\'` before `GROUP BY region`.',
        'Add `HAVING SUM(amount) >= 500` right after `GROUP BY region`.',
        'Sort `ORDER BY total_revenue DESC`.',
      ],
      referenceSolution: `SELECT region, COUNT(*) AS order_count, SUM(amount) AS total_revenue
FROM orders
WHERE status = 'paid'
GROUP BY region
HAVING SUM(amount) >= 500
ORDER BY total_revenue DESC;`,
      sqlTables: {
        orders: [
          { id: 1, region: 'NA', status: 'paid', amount: 400 },
          { id: 2, region: 'NA', status: 'paid', amount: 350 },
          { id: 3, region: 'EU', status: 'paid', amount: 520 },
          { id: 4, region: 'APAC', status: 'paid', amount: 180 },
          { id: 5, region: 'APAC', status: 'refunded', amount: 900 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `SELECT region, COUNT(*) AS order_count, SUM(amount) AS total_revenue
FROM orders
WHERE status = 'paid'
GROUP BY region
ORDER BY total_revenue DESC;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Drops APAC ($180) via HAVING threshold',
          expression: 'rows.length === 2 && !rows.some((r) => r.region === "APAC")',
          expectedDescription: 'Returns only NA and EU >= $500',
        },
        {
          id: 't2',
          label: 'Computes NA ($750) and EU ($520) totals accurately',
          expression: 'rows[0]?.region === "NA" && rows[0]?.total_revenue === 750 && rows[1]?.total_revenue === 520',
          expectedDescription: 'NA ($750) first, EU ($520) second',
        },
      ],
    },

    {
      id: 'sql-m11',
      number: '11',
      title: 'CTEs (WITH) & Partitioned Window Rankings',
      durationMinutes: 45,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'Real warehouse pipelines read like clean chapters using CTEs (`WITH paid_totals AS (...)`) and rank leaders *within each region* without collapsing rows using `ROW_NUMBER() OVER (PARTITION BY ...)`!',
      keyConcepts: [
        'Breaking multi-step logic into readable Common Table Expressions (`WITH`)',
        'Why Window Functions (`ROW_NUMBER() OVER`) keep individual rows intact unlike `GROUP BY`',
        'Resetting rankings per region via `PARTITION BY region ORDER BY ltv DESC`',
      ],
      architectureNote:
        'Joining a pre-aggregated CTE (`paid_totals`) to `accounts` and ranking with `ROW_NUMBER()` lets executives view every customer’s LTV AND regional rank side by side.',
      deliverableTitle: 'Build a CTE + ROW_NUMBER() regional LTV leaderboard',
      deliverablePrompt:
        'Create a CTE `paid_totals` summing `paid = 1` invoice amounts per `customer_id`, join `accounts AS a`, and rank accounts descending by `ltv` via `ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC) AS regional_rank`.',
      acceptanceCriteria: [
        'Computes paid-only customer LTV cleanly in CTE',
        'Excludes unpaid invoice ($900) from Harbor Bio LTV',
        'Ranks NA and EU accounts independently starting at 1',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 11 of 12 · CTE + Window Leaderboard',
        diagram: {
          type: 'capstone-assembly',
          title: 'Two-Step CTE & Partitioned Window Pipeline',
          caption: 'First aggregate paid LTV inside WITH paid_totals; then join accounts and rank per region.',
          nodes: ['WITH paid_totals', 'JOIN accounts', 'ROW_NUMBER() OVER'],
        },
        sections: [
          {
            heading: 'Readable Multi-Step Queries with WITH',
            explanation:
              'A Common Table Expression (`WITH paid_totals AS (...)`) lets you build a named temporary result table first, then query and join it cleanly below—eliminating messy nested subqueries.',
            codeLanguage: 'sql',
            codeSnippet: 'WITH paid_totals AS (\n  SELECT customer_id, SUM(amount) AS ltv\n  FROM invoices WHERE paid = 1\n  GROUP BY customer_id\n)\nSELECT a.company, a.region, p.ltv\nFROM accounts AS a\nINNER JOIN paid_totals AS p ON a.id = p.customer_id;',
          },
          {
            heading: 'Ranking Per Region with ROW_NUMBER()',
            explanation:
              'Adding `ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC) AS regional_rank` numbers rows `1, 2...` separately inside `NA` and `EU`.',
          },
        ],
        liveExample: {
          title: 'Live Example: Step 1 Paid LTV CTE',
          description: 'Inspect how `paid_totals` drops unpaid invoices before joining.',
          code: 'WITH paid_totals AS (\n  SELECT customer_id, SUM(amount) AS ltv\n  FROM invoices\n  WHERE paid = 1\n  GROUP BY customer_id\n)\nSELECT a.company, a.region, p.ltv\nFROM accounts AS a\nINNER JOIN paid_totals AS p ON a.id = p.customer_id\nORDER BY p.ltv DESC;',
          expectedOutput: 'Northstar ($750), Harbor ($500), Beacon ($420).',
        },
        commonMistake: {
          title: 'Omitting `PARTITION BY` in Regional Leaderboards',
          wrongWay: 'ROW_NUMBER() OVER (ORDER BY p.ltv DESC)  -- Gives 1 global list instead of per-region!',
          rightWay: 'ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC)',
          whyItHappens:
            'Without `PARTITION BY a.region`, row numbers never reset to `1` for each region.',
        },
        tryItMission:
          'Complete the CTE + `INNER JOIN` + `ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC) AS regional_rank` query.',
      },
      knowledgeChecks: [
        {
          question: "Why pre-aggregate invoice totals in a CTE before joining to accounts?",
          options: ["CTEs run faster than joins", "So each account joins to one totals row — no fan-out double-counting", "Because JOIN cannot follow GROUP BY"],
          correctIndex: 1,
          explanation: "Aggregating first collapses many invoices to one row per account before the join multiplies anything.",
        },
        {
          question: "`ROW_NUMBER() OVER (PARTITION BY region ORDER BY paid_revenue DESC)` differs from `GROUP BY region` because it…",
          options: ["Keeps every account row and adds a rank within its region", "Returns one row per region", "Sorts the whole table by region only"],
          correctIndex: 0,
          explanation: "Windows annotate rows; GROUP BY collapses them.",
        },
        {
          question: "Scenario: two NA accounts tie at $800 paid revenue. For a repeatable leaderboard you must…",
          options: ["Use `LIMIT 1`", "Add a deterministic tie-breaker, e.g. `ORDER BY paid_revenue DESC, id ASC`", "Remove one account"],
          correctIndex: 1,
          explanation: "Without a tie-breaker, ranks 1 and 2 can swap between runs.",
        },
      ],
      hints: [
        'Write `WITH paid_totals AS (SELECT customer_id, SUM(amount) AS ltv FROM invoices WHERE paid = 1 GROUP BY customer_id)`.',
        'Join `accounts AS a INNER JOIN paid_totals AS p ON a.id = p.customer_id`.',
        'Add `ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC) AS regional_rank` and sort `ORDER BY a.region ASC, regional_rank ASC`.',
      ],
      referenceSolution: `WITH paid_totals AS (
  SELECT customer_id, SUM(amount) AS ltv
  FROM invoices
  WHERE paid = 1
  GROUP BY customer_id
)
SELECT a.company, a.region, p.ltv,
  ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC) AS regional_rank
FROM accounts AS a
INNER JOIN paid_totals AS p ON a.id = p.customer_id
ORDER BY a.region ASC, regional_rank ASC;`,
      sqlTables: {
        accounts: [
          { id: 'A1', company: 'Northstar Ops', region: 'NA' },
          { id: 'A2', company: 'Harbor Bio', region: 'NA' },
          { id: 'A3', company: 'Beacon EU', region: 'EU' },
        ],
        invoices: [
          { inv_id: 1, customer_id: 'A1', paid: 1, amount: 300 },
          { inv_id: 2, customer_id: 'A1', paid: 1, amount: 450 },
          { inv_id: 3, customer_id: 'A2', paid: 1, amount: 500 },
          { inv_id: 4, customer_id: 'A2', paid: 0, amount: 900 },
          { inv_id: 5, customer_id: 'A3', paid: 1, amount: 420 },
        ],
      },
      workspaceFiles: [
        { filename: 'query.sql', language: 'sql', readOnly: false, content: 'Editable SQL query' },
      ],
      starterCode: `-- TODO: Add WITH paid_totals CTE and ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY p.ltv DESC)
SELECT a.company, a.region
FROM accounts AS a;`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes paid-only LTV inside CTE excluding unpaid $900',
          expression:
            'rows.some((r) => r.company === "Northstar Ops" && r.ltv === 750) && rows.some((r) => r.company === "Harbor Bio" && r.ltv === 500)',
          expectedDescription: 'Northstar LTV = 750 and Harbor LTV = 500',
        },
        {
          id: 't2',
          label: 'Resets regional_rank = 1 per region',
          expression:
            'rows.some((r) => r.region === "EU" && r.regional_rank === 1) && rows.some((r) => r.company === "Northstar Ops" && r.regional_rank === 1) && rows.some((r) => r.company === "Harbor Bio" && r.regional_rank === 2)',
          expectedDescription: 'NA ranks Northstar #1, Harbor #2; EU ranks Beacon #1',
        },
      ],
    },

    {
      id: 'sql-m12',
      number: '12',
      title: 'Final project: SaaS Revenue & Retention Query Pack',
      durationMinutes: 180,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'rubric',
      runtime: 'sql',
      lessonSummary:
        'Connect every SQL building block from Lessons 01–11 into four runnable queries (Q1–Q4) against the seeded capstone tables, plus a 300–500-word brief that reconciles every number. Postgres-style SQL, as taught in the browser engine.',
      keyConcepts: [
        'LEFT JOIN retention audit: zero-order customers stay visible, NULL region handled explicitly',
        'WHERE before GROUP BY, HAVING after: refund exclusion and the $500 Finance reporting floor',
        'CTE pre-aggregation and ROW_NUMBER() partitioning with a deterministic tie-breaker',
      ],
      architectureNote:
        'Zero paid orders are a retention signal to audit, not proof of churn — and paid revenue to date is not lifetime value. The brief must claim only what the queries show.',
      deliverableTitle: 'Submit Q1–Q4 query pack + brief with reconciliation',
      deliverablePrompt:
        'Q1: every customer (id, name, region, paid_order_count), paid orders only, zeros shown, sort by id. Q2: region, paid_orders, total_revenue from paid orders, NULL region excluded, HAVING total >= $500 Finance floor, sort by total_revenue DESC, region ASC. Q3: CTE pre-aggregation, every account (id, company, region, paid_revenue_to_date = SUM(amount - discount) over paid invoices, zeros shown), sort by region, paid_revenue_to_date DESC, id. Q4: regional_rank via ROW_NUMBER() OVER (PARTITION BY region …), every account included, ties broken deterministically, sort by region, regional_rank. Brief: 300–500 words covering the retention audit (name C3/C8 and C7), WHERE vs HAVING and the refunded $500, CTE fan-out prevention with the A6 and tie-breaker decisions, and the reconciliation $2,500 + $450 + $210 = $3,160.',
      acceptanceCriteria: [
        'Q1 returns all 8 customers with C3/C8 at paid_order_count 0 and C7 region NULL',
        'Q2 returns exactly NA (3, $1,500) and EU (4, $1,000); refunded $500 excluded in WHERE',
        'Q3/Q4 include A6 at 0, discounts applied, unpaid excluded, ties broken by id',
        'Brief is 300–500 words and reconciles $2,500 reported to $3,160 grand paid',
        'Scores >= 80 / 100 against the published rubric, with at least half marks in each core criterion',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 12 of 12 · Complete Query Pack Capstone',
        diagram: {
          type: 'capstone-assembly',
          title: 'SaaS Revenue & Retention Query Pack',
          caption: 'Clean columns, NULL checks, LEFT JOIN audits, HAVING filters, and partitioned windows unite cleanly.',
          nodes: ['IS NOT NULL + LEFT JOIN', 'WHERE vs HAVING', 'CTE + ROW_NUMBER()'],
        },
        sections: [
          {
            heading: 'One Schema, Four Questions',
            explanation:
              'The capstone tables are seeded exactly as specified: `customers(id, name, plan, region)`, `orders(order_id, customer_id, status, amount)`, `accounts(id, company, region)` and `invoices(invoice_id, customer_id, amount, discount, paid)`. Exactly 2 customers have zero orders, 1 region is NULL, 1 order is refunded, and 2 invoices are unpaid — your queries and brief must account for each. Inspect `seed_tables.json` in the workspace.',
          },
        ],
        liveExample: {
          title: 'Live Example: Brief Outline',
          description: 'Cover the audit, the aggregation order, and the reconciliation — with your own numbers.',
          code: '1. Retention audit: LEFT JOIN keeps C3/C8 visible at zero; C7 NULL region tested with IS NULL; zero orders = signal to audit, not proof of churn.\n2. Aggregation order: WHERE removes the refunded $500 before GROUP BY; HAVING applies the $500 Finance reporting floor after SUM.\n3. CTE + window: pre-aggregation prevents fan-out; A6 ranks last in NA at 0; ties break by id.\n4. Reconciliation: $2,500 reported + $450 APAC + $210 NULL-region = $3,160 grand paid.',
          expectedOutput: 'Brief of 300–500 words whose numbers match your query results',
        },
        commonMistake: {
          title: 'Confusing WHERE and HAVING or Ignoring Join Fan-Out',
          wrongWay: '"We join all tables directly and use WHERE for everything."',
          rightWay: '"We use WHERE before GROUP BY, HAVING after, and pre-aggregate inside a CTE before joining to avoid double-counting."',
          whyItHappens:
            'Joining two one-to-many tables before summing multiplies revenue totals silently unless pre-aggregated in a CTE.',
        },
        tryItMission:
          'Write Q1–Q4 in the submission form below, add your 300–500-word brief with reconciliation, and submit.',
      },
      knowledgeChecks: [
        {
          question: "Why do analysts pre-aggregate in a CTE before joining another multi-row table?",
          options: ["To prevent join fan-out silently multiplying totals", "To avoid writing ORDER BY", "Because CTEs store data permanently"],
          correctIndex: 0,
          explanation: "Joining two one-to-many tables row-by-row duplicates amounts before SUM ever sees them.",
        },
        {
          question: "Scenario: Q1 surfaces 2 zero-order customers, but your Q4 leaderboard INNER JOINs and they vanish. The problem is…",
          options: ["None — leaderboards only show buyers", "The brief claims retention visibility the queries contradict", "ROW_NUMBER cannot rank zero values"],
          correctIndex: 1,
          explanation: "Either include zero-revenue accounts ranked last, or state the exclusion explicitly — consistency is the criterion.",
        },
        {
          question: "Your regional totals sum to $2,500 but grand paid revenue is $3,160. A passing reconciliation…",
          options: ["Adjusts a region until it ties", "Reports $2,500 as the grand total", "Names the $660 difference (below-floor region + NULL-region rows)"],
          correctIndex: 2,
          explanation: "Reconciliation explains exclusions; it never plugs them.",
        },
      ],
      hints: [
        'Q1: put the paid condition in the ON clause (`AND o.status = \'paid\'`) and COUNT(o.order_id) — WHERE would cancel the LEFT JOIN and COUNT(*) would give zero-order customers 1.',
        'Q2: refund and NULL-region filters belong in WHERE; the $500 floor belongs in HAVING.',
        'Q3/Q4: aggregate amount - discount over paid = 1 inside the CTE, LEFT JOIN it back, COALESCE to 0, and break revenue ties by id inside the window ORDER BY.',
      ],
      referenceSolution: serializeSqlQueryPack(SQL_CAPSTONE_REFERENCE_QUERIES),
      sqlTables: SQL_CAPSTONE_TABLES,
    },
  ],
};
