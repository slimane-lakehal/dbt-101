'use strict';

// ── RENDER HELPERS ──────────────────────────────────────────────────────────

function codeBlock(lang, code) {
  return `<div class="code-block"><pre><code class="language-${lang}">${code.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</code></pre></div>`;
}

function callout(type, html) {
  // type: tip | warning | info
  const icons = { tip: '💡', warning: '⚠️', info: 'ℹ️' };
  return `<div class="callout callout-${type}"><span class="callout-icon">${icons[type]||'ℹ️'}</span><div>${html}</div></div>`;
}

function compareTable(leftHead, rightHead, rows) {
  const rowsHtml = rows.map(([l,r]) => `<tr><td>${l}</td><td>${r}</td></tr>`).join('');
  return `<table class="compare-table"><thead><tr><th>${leftHead}</th><th>${rightHead}</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
}

// ── FOUNDATIONS RENDERS ─────────────────────────────────────────────────────

function renderEtlVsElt() {
  return `
<h3>The old way: ETL</h3>
<p><strong>ETL</strong> (Extract → Transform → Load) was the dominant pattern when storage was expensive and compute happened outside the warehouse:</p>
<ol>
  <li><strong>Extract</strong> — pull raw data from sources</li>
  <li><strong>Transform</strong> — clean and reshape in an external tool (Spark, Pandas, a stored procedure)</li>
  <li><strong>Load</strong> — write the cleaned result into the warehouse</li>
</ol>
<p>The transformation step required dedicated infrastructure, specialised engineers, and a slow feedback loop. Every schema change downstream meant rewriting pipeline code.</p>

<h3>The new way: ELT</h3>
<p><strong>ELT</strong> (Extract → Load → Transform) flips the order. Modern cloud warehouses — BigQuery, Snowflake, Redshift, Databricks — are fast enough and cheap enough that it makes sense to:</p>
<ol>
  <li><strong>Extract</strong> — pull raw data (tools: Fivetran, Airbyte, Stitch)</li>
  <li><strong>Load</strong> — land raw data in the warehouse <em>as-is</em></li>
  <li><strong>Transform</strong> — use SQL <em>inside</em> the warehouse to build clean, modelled tables</li>
</ol>
${callout('tip', 'The raw data is always there. You can re-run the transform at any time without re-extracting. This is the key insight behind dbt.')}

<h3>Why this matters</h3>
${compareTable('ETL', 'ELT',
  [
    ['Transform before loading', 'Transform after loading'],
    ['Compute outside warehouse (Spark, Glue)', 'Compute inside warehouse (SQL)'],
    ['Schema-on-write', 'Schema-on-read'],
    ['Data engineers own transforms', 'Analytics engineers own transforms'],
    ['Hard to re-run / debug', 'Re-run anytime: <code>dbt run</code>'],
    ['Weeks to add a new metric', 'Minutes to add a new metric'],
  ]
)}

<h3>dbt's role</h3>
<p>dbt is the <strong>T in ELT</strong>. It does nothing about extraction or loading — it takes raw data that already lives in your warehouse and transforms it into clean, tested, documented tables and views that analysts and BI tools can trust.</p>
<p>This narrow focus is what makes dbt powerful: it does one thing and it does it using a language every data person already knows — <strong>SQL</strong>.</p>`;
}

function renderWhatIsDbt() {
  return `
<h3>One sentence</h3>
<p>dbt (data build tool) is an open-source CLI that lets you write SQL <code>SELECT</code> statements and handles the <code>CREATE TABLE / VIEW</code> boilerplate, dependency ordering, testing, and documentation for you.</p>

<h3>What dbt actually does</h3>
<p>You write <code>.sql</code> files — called <strong>models</strong> — that contain a single <code>SELECT</code>. dbt compiles them into DDL/DML and runs them in your warehouse in the correct order:</p>
${codeBlock('sql', `-- models/staging/stg_orders.sql
-- You write this:
select
    id          as order_id,
    customer_id,
    status,
    amount_cents
from {{ source('raw', 'orders') }}`)}
${codeBlock('sql', `-- dbt compiles and runs:
create or replace view analytics.stg_orders as (
    select
        id          as order_id,
        customer_id,
        status,
        amount_cents
    from raw.orders
);`)}

<h3>Two flavours</h3>
${compareTable('dbt Core', 'dbt Cloud',
  [
    ['Free, open-source CLI', 'Managed SaaS (free tier available)'],
    ['You manage environment + scheduling', 'Built-in IDE, scheduling, CI/CD'],
    ['Install via pip', 'Browser-based, no install'],
    ['Integrates with any CI tool', 'Native GitHub/GitLab integration'],
  ]
)}
${callout('info', 'This course uses dbt Core throughout. Everything you learn transfers directly to dbt Cloud — it adds a UI layer but the underlying model/test/doc primitives are identical.')}

<h3>Adapters</h3>
<p>dbt connects to your warehouse via an <strong>adapter</strong>. Install the one that matches your warehouse:</p>
${codeBlock('bash', `pip install dbt-bigquery      # Google BigQuery
pip install dbt-snowflake     # Snowflake
pip install dbt-redshift      # Amazon Redshift
pip install dbt-duckdb        # DuckDB (great for local dev)`)}

<h3>The mental model</h3>
<p>Think of dbt as <strong>Git + Make for SQL</strong>: it tracks which model depends on which, runs them in the right order (like Make targets), and lets you version-control your entire transformation layer in a Git repo.</p>`;
}

function renderStack() {
  return `
<h3>The modern data stack</h3>
<p>The modern data stack is a set of loosely-coupled, best-of-breed cloud tools. Each layer has one job:</p>
<div class="stack-diagram">
  <div class="stack-layer"><span class="stack-label">Sources</span><span class="stack-tools">Postgres · Salesforce · Stripe · GA4 · S3</span></div>
  <div class="stack-arrow">↓ Extract &amp; Load</div>
  <div class="stack-layer"><span class="stack-label">Ingestion</span><span class="stack-tools">Fivetran · Airbyte · Stitch · custom scripts</span></div>
  <div class="stack-arrow">↓ Raw data lands here</div>
  <div class="stack-layer accent-layer"><span class="stack-label">Warehouse</span><span class="stack-tools">BigQuery · Snowflake · Redshift · Databricks · DuckDB</span></div>
  <div class="stack-arrow accent-arrow">↕ dbt transforms inside the warehouse</div>
  <div class="stack-layer"><span class="stack-label">BI / Consumption</span><span class="stack-tools">Looker · Tableau · Metabase · Mode · Hex</span></div>
</div>

<h3>Where dbt lives</h3>
<p>dbt runs entirely inside the warehouse layer. It reads from raw schemas (landed by your ingestion tool) and writes to modelled schemas (consumed by your BI tool). It never moves data out of the warehouse.</p>

<h3>Why this stack won</h3>
<ul>
  <li><strong>Storage is cheap</strong> — landing raw data costs almost nothing</li>
  <li><strong>Compute is elastic</strong> — you only pay when running queries</li>
  <li><strong>SQL is universal</strong> — every analyst knows it; no Spark/JVM expertise required</li>
  <li><strong>Git-based</strong> — version control, code review, CI/CD apply to your transformation layer just like application code</li>
</ul>

<h3>The analytics engineer</h3>
<p>The modern data stack created a new role: the <strong>analytics engineer</strong>. Someone who sits between data engineering and data analysis — comfortable with SQL and data modelling, but focused on delivering clean, documented, tested datasets rather than raw infrastructure.</p>
${callout('tip', 'dbt is the primary tool of the analytics engineer. If you are learning dbt, you are learning the craft of analytics engineering.')}`;
}

function renderStructure() {
  return `
<h3>A dbt project is just a folder</h3>
<p>At its core, a dbt project is a directory with a <code>dbt_project.yml</code> file and a <code>models/</code> folder:</p>
${codeBlock('text', `my_project/
├── dbt_project.yml        ← project config (name, warehouse, paths)
├── profiles.yml           ← connection credentials (usually ~/.dbt/)
├── models/
│   ├── staging/           ← raw → clean, 1:1 with sources
│   ├── intermediate/      ← business logic joins
│   └── marts/             ← BI-ready facts and dimensions
│       └── core/
├── tests/                 ← singular SQL tests
├── macros/                ← reusable Jinja functions
├── seeds/                 ← static CSV files
├── snapshots/             ← SCD Type 2 history tables
└── analyses/              ← ad-hoc SQL (not materialised)`)}

<h3>The 3-layer model</h3>
<p>The most important convention in dbt is the <strong>staging → intermediate → marts</strong> layering:</p>

<h4>1. Staging</h4>
<p>One model per source table. Light cleaning only: rename columns, cast types, no business logic, no joins.</p>
${codeBlock('sql', `-- models/staging/stg_customers.sql
select
    id              as customer_id,
    email,
    created_at::timestamp as created_at,
    upper(country)  as country
from {{ source('raw', 'customers') }}`)}

<h4>2. Intermediate</h4>
<p>Business logic: joins, aggregations, calculations. Joins staging models together. Often ephemeral or view.</p>
${codeBlock('sql', `-- models/intermediate/int_orders_enriched.sql
select
    o.order_id,
    o.customer_id,
    c.email         as customer_email,
    o.amount_cents / 100.0 as amount_dollars,
    o.status
from {{ ref('stg_orders') }} o
join {{ ref('stg_customers') }} c using (customer_id)`)}

<h4>3. Marts</h4>
<p>BI-ready, named for the business domain. Usually tables. Prefix: <code>fct_</code> (facts) or <code>dim_</code> (dimensions).</p>
${codeBlock('sql', `-- models/marts/core/fct_orders.sql
select
    order_id,
    customer_id,
    amount_dollars,
    status,
    date_trunc('month', created_at) as order_month
from {{ ref('int_orders_enriched') }}`)}

${callout('tip', 'The <code>{{ ref() }}</code> function is how dbt knows the dependency graph. It always refers to another model by name — never hard-code schema.table_name.')}

<h3>dbt_project.yml</h3>
${codeBlock('yaml', `name: 'my_project'
version: '1.0.0'
profile: 'my_profile'    # matches profiles.yml entry

model-paths: ["models"]
seed-paths: ["seeds"]
macro-paths: ["macros"]
snapshot-paths: ["snapshots"]

models:
  my_project:
    staging:
      +materialized: view
    intermediate:
      +materialized: ephemeral
    marts:
      +materialized: table`)}`;
}

function renderGit() {
  return `
<h3>Why Git matters for dbt</h3>
<p>A dbt project is source code. Every model, test, and doc lives in plain text files. This means Git gives you everything for free: history, branching, code review, rollback, CI/CD.</p>
${callout('info', 'dbt Cloud has built-in Git integration. With dbt Core you connect to GitHub/GitLab directly. Either way, Git is non-negotiable — it is how dbt projects are managed in production.')}

<h3>Workflow: feature branch</h3>
${codeBlock('bash', `# 1. Start from main
git checkout main && git pull

# 2. Create a feature branch
git checkout -b feat/add-revenue-model

# 3. Write your model
# models/marts/finance/fct_revenue.sql

# 4. Test locally
dbt run --select fct_revenue
dbt test --select fct_revenue

# 5. Commit
git add models/marts/finance/fct_revenue.sql
git commit -m "feat: add fct_revenue model"

# 6. Push & open PR
git push origin feat/add-revenue-model
# → open pull request, CI runs dbt build`)}

<h3>Branching strategy for dbt</h3>
${compareTable('Branch', 'Purpose',
  [
    ['<code>main</code>', 'Production — runs on a schedule in your warehouse'],
    ['<code>dev/&lt;name&gt;</code>', 'Personal sandbox — runs in a dev schema (e.g., <code>dbt_alice</code>)'],
    ['<code>feat/&lt;desc&gt;</code>', 'Feature development — opened as a PR to main'],
    ['<code>fix/&lt;desc&gt;</code>', 'Bug fixes — same process as feature branches'],
  ]
)}

<h3>profiles.yml: dev vs prod</h3>
${codeBlock('yaml', `# ~/.dbt/profiles.yml
my_project:
  target: dev     # default target
  outputs:
    dev:
      type: bigquery
      method: oauth
      project: my-gcp-project
      dataset: dbt_{{ env_var('DBT_USER', 'dev') }}  # personal schema
    prod:
      type: bigquery
      method: service-account
      project: my-gcp-project
      dataset: analytics   # shared production schema
      keyfile: /secrets/sa.json`)}
${callout('tip', 'Never commit <code>profiles.yml</code> with real credentials. Add it to <code>.gitignore</code> and use environment variables or a secrets manager in CI.')}

<h3>Key Git commands for dbt engineers</h3>
${codeBlock('bash', `git status                      # what changed?
git diff models/staging/stg_orders.sql  # see changes
git log --oneline -10           # recent history
git stash                       # save work-in-progress
git stash pop                   # restore stashed work
git rebase main                 # update branch from main`)}`;
}

function renderFirstModel() {
  return `
<h3>Prerequisites</h3>
${codeBlock('bash', `# Install dbt (pick your adapter)
pip install dbt-duckdb        # easiest for local learning
# or: dbt-bigquery, dbt-snowflake, dbt-redshift

# Verify
dbt --version`)}

<h3>Step 1: initialise a project</h3>
${codeBlock('bash', `dbt init my_first_project
cd my_first_project`)}
<p>dbt asks for your warehouse type and writes a starter <code>dbt_project.yml</code> and an example model in <code>models/example/</code>.</p>

<h3>Step 2: configure your connection</h3>
${codeBlock('yaml', `# ~/.dbt/profiles.yml
my_first_project:
  target: dev
  outputs:
    dev:
      type: duckdb
      path: ./dev.duckdb`)}
${codeBlock('bash', `dbt debug    # should print "All checks passed!"`)}

<h3>Step 3: write your first model</h3>
<p>Delete the example models and create this:</p>
${codeBlock('sql', `-- models/staging/stg_orders.sql
select
    1 as order_id, 'alice@example.com' as customer_email, 100 as amount
union all
select 2, 'bob@example.com', 250
union all
select 3, 'alice@example.com', 75`)}

<h3>Step 4: run it</h3>
${codeBlock('bash', `dbt run

# Output:
# 09:12:01  Running with dbt=1.8.0
# 09:12:01  1 of 1 START sql view model dev.stg_orders ............... [RUN]
# 09:12:01  1 of 1 OK created sql view model dev.stg_orders ........... [OK]`)}

<h3>Step 5: add a test</h3>
${codeBlock('yaml', `# models/staging/_stg_schema.yml
version: 2
models:
  - name: stg_orders
    columns:
      - name: order_id
        tests:
          - unique
          - not_null`)}
${codeBlock('bash', `dbt test
# 2 of 2 PASS unique stg_orders.order_id
# 2 of 2 PASS not_null stg_orders.order_id`)}

${callout('tip', 'You now have a working dbt project: a model that runs, tests that pass, and a file structure you can grow. Every production dbt setup is an elaboration of exactly this.')}`;
}

// ── CORE RENDERS ────────────────────────────────────────────────────────────

function renderSources() {
  return `
<h3>The problem ref() solves</h3>
<p>Hard-coding schema names breaks when you switch environments:</p>
${codeBlock('sql', `-- BAD: hard-coded schema
select * from raw_prod.orders   -- breaks in dev, staging, CI`)}
${codeBlock('sql', `-- GOOD: use source() for raw data, ref() for dbt models
select * from {{ source('raw', 'orders') }}
-- dbt resolves to the correct schema per environment`)}

<h3>Declaring a source</h3>
${codeBlock('yaml', `# models/staging/_sources.yml
version: 2
sources:
  - name: raw                          # logical name used in {{ source() }}
    database: my_project               # optional, defaults to target database
    schema: raw_data                   # actual schema in the warehouse
    tables:
      - name: orders
        description: "Raw orders from the transactional database"
        columns:
          - name: id
            tests:
              - unique
              - not_null
      - name: customers
      - name: products`)}

<h3>Using source() in a model</h3>
${codeBlock('sql', `-- models/staging/stg_orders.sql
select
    id          as order_id,
    customer_id,
    status,
    amount_cents,
    created_at
from {{ source('raw', 'orders') }}`)}

<h3>Source freshness</h3>
<p>dbt can alert you when source data stops arriving:</p>
${codeBlock('yaml', `sources:
  - name: raw
    tables:
      - name: orders
        freshness:
          warn_after: {count: 12, period: hour}
          error_after: {count: 24, period: hour}
        loaded_at_field: _fivetran_synced`)}
${codeBlock('bash', `dbt source freshness
# WARN: Source raw.orders is 14 hours old (warn threshold: 12 hours)`)}

<h3>The ref() function and the DAG</h3>
<p><code>{{ ref('model_name') }}</code> does two things:</p>
<ol>
  <li>Resolves to the correct <code>schema.model_name</code> for the current target</li>
  <li>Tells dbt that the current model <em>depends on</em> the referenced model</li>
</ol>
<p>dbt builds a <strong>DAG</strong> (Directed Acyclic Graph) from all <code>ref()</code> calls and runs models in topological order — parents always before children.</p>
${codeBlock('bash', `# Visualise the DAG
dbt docs generate
dbt docs serve   # opens http://localhost:8080 with interactive lineage graph`)}

${callout('tip', 'The DAG is the most important concept in dbt. Every model\'s lineage is explicit and auditable. There are no implicit dependencies.')}

<h3>Node selection</h3>
${codeBlock('bash', `dbt run --select stg_orders          # run one model
dbt run --select staging.*          # run all staging models
dbt run --select +fct_orders        # run fct_orders and all its ancestors
dbt run --select fct_orders+        # run fct_orders and all its descendants
dbt run --select 1+fct_orders+1     # one level up and one level down`)}`;
}

function renderMaterialization() {
  return `
<h3>What is materialization?</h3>
<p>Materialization controls <em>how</em> dbt writes your model to the warehouse. The same <code>SELECT</code> can become a view, a table, an incremental append, or nothing at all.</p>

<h3>View (default)</h3>
<p>dbt runs <code>CREATE OR REPLACE VIEW</code>. No data is stored — the query runs every time the view is queried.</p>
${codeBlock('sql', `{{ config(materialized='view') }}
select * from {{ ref('stg_orders') }}`)}
<ul>
  <li><strong>Pro:</strong> always fresh, no storage cost, fast to build</li>
  <li><strong>Con:</strong> slow at query time if the underlying data is large</li>
  <li><strong>Use for:</strong> staging models, lightweight transformations</li>
</ul>

<h3>Table</h3>
<p>dbt runs <code>CREATE OR REPLACE TABLE</code>. Data is fully materialised on every <code>dbt run</code>.</p>
${codeBlock('sql', `{{ config(materialized='table') }}
select * from {{ ref('int_orders_enriched') }}`)}
<ul>
  <li><strong>Pro:</strong> fast query performance</li>
  <li><strong>Con:</strong> rebuilds entire table every run — expensive for large data</li>
  <li><strong>Use for:</strong> mart models, aggregations used by BI tools</li>
</ul>

<h3>Incremental</h3>
<p>On first run: builds the full table. On subsequent runs: processes only <em>new or changed rows</em> and merges them in.</p>
${codeBlock('sql', `{{ config(
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='merge'
) }}

select
    order_id,
    customer_id,
    amount_dollars,
    updated_at
from {{ ref('int_orders_enriched') }}

{% if is_incremental() %}
    -- Only process rows newer than the latest we already have
    where updated_at > (select max(updated_at) from {{ this }})
{% endif %}`)}
<ul>
  <li><strong>Pro:</strong> processes a fraction of the data on each run</li>
  <li><strong>Con:</strong> more complex; requires a reliable updated_at or event timestamp</li>
  <li><strong>Use for:</strong> large event tables, high-volume fact tables</li>
</ul>

<h3>Ephemeral</h3>
<p>The model is compiled as a CTE — it doesn't exist in the warehouse at all. Other models that ref() it get the SQL inlined.</p>
${codeBlock('sql', `{{ config(materialized='ephemeral') }}
select * from {{ ref('stg_orders') }} where status = 'completed'`)}
<ul>
  <li><strong>Pro:</strong> no warehouse clutter; DRY principle for shared CTEs</li>
  <li><strong>Con:</strong> can't query directly; hard to debug</li>
  <li><strong>Use for:</strong> shared logic referenced by multiple models</li>
</ul>

<h3>Setting materialization by layer</h3>
${codeBlock('yaml', `# dbt_project.yml
models:
  my_project:
    staging:
      +materialized: view       # cheap, always fresh
    intermediate:
      +materialized: ephemeral  # no clutter
    marts:
      +materialized: table      # BI performance`)}

${callout('tip', 'Start with views everywhere. Only switch to tables when queries are slow, and to incremental when tables are too expensive to rebuild.')}`;
}

function renderTesting() {
  return `
<h3>Why test data?</h3>
<p>Unlike application code, broken data doesn't throw exceptions — it silently produces wrong numbers. A dashboard that shows $0 revenue or 10× expected customers will be trusted by stakeholders until it causes a real decision. Tests are your defence.</p>

<h3>Generic tests</h3>
<p>Declared in YAML, run against any column. dbt ships four built-in generic tests:</p>
${codeBlock('yaml', `# models/staging/_stg_schema.yml
version: 2
models:
  - name: stg_orders
    columns:
      - name: order_id
        tests:
          - unique
          - not_null
      - name: status
        tests:
          - accepted_values:
              values: ['placed', 'shipped', 'delivered', 'cancelled']
      - name: customer_id
        tests:
          - relationships:
              to: ref('stg_customers')
              field: customer_id`)}

<h3>Singular tests</h3>
<p>SQL files in <code>tests/</code> that return rows only when the test <em>fails</em>:</p>
${codeBlock('sql', `-- tests/assert_positive_revenue.sql
-- Returns rows where amount is negative (i.e., test failures)
select order_id, amount_dollars
from {{ ref('fct_orders') }}
where amount_dollars < 0`)}
${codeBlock('bash', `dbt test
# PASS assert_positive_revenue (0 rows returned = no failures)`)}

<h3>dbt-utils extended tests</h3>
${codeBlock('yaml', `# packages.yml
packages:
  - package: dbt-labs/dbt_utils
    version: [">=1.0.0"]`)}
${codeBlock('yaml', `# Now available in YAML tests:
columns:
  - name: order_date
    tests:
      - dbt_utils.not_null_proportion:
          at_least: 0.95   # at least 95% not null
  - name: email
    tests:
      - dbt_utils.expression_is_true:
          expression: "email like '%@%'"   # basic email format`)}

<h3>Severity levels</h3>
${codeBlock('yaml', `columns:
  - name: amount_dollars
    tests:
      - not_null:
          severity: error    # fails the run (default)
      - dbt_utils.expression_is_true:
          expression: "amount_dollars >= 0"
          severity: warn     # logs warning, run continues`)}

<h3>Running tests</h3>
${codeBlock('bash', `dbt test                          # run all tests
dbt test --select stg_orders       # test one model
dbt test --select source:raw       # test source freshness tests
dbt build                          # run + test in one command (recommended)`)}

${callout('tip', '<code>dbt build</code> runs models, seeds, snapshots, and tests in DAG order — failing tests on a parent stop descendants from running. Use this in production.')}`;
}

function renderDocs() {
  return `
<h3>Why documentation in dbt?</h3>
<p>Documentation lives next to the code, in the same Git repo, reviewed in the same PRs. This is the only way docs stay in sync with the data model — external wikis always drift.</p>

<h3>Column-level docs in YAML</h3>
${codeBlock('yaml', `# models/marts/core/_core_schema.yml
version: 2
models:
  - name: fct_orders
    description: "One row per order. Grain: order_id."
    columns:
      - name: order_id
        description: "Unique identifier for the order."
        tests:
          - unique
          - not_null
      - name: amount_dollars
        description: "Order total in USD, converted from cents."
      - name: status
        description: >
          Current order status. Values: placed, shipped, delivered, cancelled.
          Note: 'cancelled' orders have amount_dollars = 0.`)}

<h3>Doc blocks (for long descriptions)</h3>
${codeBlock('markdown', `{# docs/orders.md #}
{% docs order_status %}
The current lifecycle status of the order.

| Value | Meaning |
|-------|---------|
| placed | Customer submitted order, payment pending |
| shipped | Warehouse confirmed shipment |
| delivered | Carrier confirmed delivery |
| cancelled | Order cancelled before or after shipment |
{% enddocs %}`)}
${codeBlock('yaml', `columns:
  - name: status
    description: "{{ doc('order_status') }}"`)}

<h3>Generating and serving docs</h3>
${codeBlock('bash', `dbt docs generate    # creates target/catalog.json + manifest.json
dbt docs serve       # serves at http://localhost:8080`)}
<p>The docs site includes: searchable model list, column descriptions, tests, and an interactive <strong>lineage graph</strong> showing the full DAG.</p>

<h3>Data contracts (dbt 1.5+)</h3>
<p>Contracts enforce that a model's columns and types match what's declared in YAML. Downstream consumers can rely on the schema not changing without a version bump:</p>
${codeBlock('yaml', `models:
  - name: fct_orders
    config:
      contract:
        enforced: true    # dbt errors if column types don't match
    columns:
      - name: order_id
        data_type: int64
        constraints:
          - type: not_null
      - name: amount_dollars
        data_type: float64`)}

<h3>Model versions (dbt 1.5+)</h3>
${codeBlock('yaml', `models:
  - name: fct_orders
    latest_version: 2
    versions:
      - v: 1
        defined_in: fct_orders_v1   # legacy file still runs
      - v: 2
        # uses fct_orders.sql`)}
${codeBlock('sql', `-- Consumers ref the version they need:
select * from {{ ref('fct_orders', v=2) }}`)}

${callout('tip', 'Aim to document every column in your marts layer. Run <code>dbt docs generate</code> in CI and link the artifact to your PRs — reviewers can see lineage without checking out the branch.')}`;
}

function renderMacros() {
  return `
<h3>Jinja in dbt</h3>
<p>dbt uses Jinja2 templating. You have seen <code>{{ ref() }}</code> and <code>{{ source() }}</code> — these are Jinja expressions. You can write any Jinja logic in your models:</p>
${codeBlock('sql', `-- {{ }} outputs a value
select {{ 1 + 1 }}           -- → select 2

-- {% %} is a control statement (no output)
{% set statuses = ['placed', 'shipped', 'delivered'] %}

select
{% for s in statuses %}
    sum(case when status = '{{ s }}' then 1 else 0 end) as {{ s }}_count
    {{ ',' if not loop.last }}
{% endfor %}
from {{ ref('stg_orders') }}`)}

<h3>Writing a macro</h3>
<p>Macros are reusable Jinja functions defined in the <code>macros/</code> folder:</p>
${codeBlock('sql', `{# macros/cents_to_dollars.sql #}
{% macro cents_to_dollars(column_name, precision=2) %}
    round({{ column_name }} / 100.0, {{ precision }})
{% endmacro %}`)}
${codeBlock('sql', `-- Use it in any model:
select
    order_id,
    {{ cents_to_dollars('amount_cents') }}    as amount_dollars,
    {{ cents_to_dollars('shipping_cents', 4) }} as shipping_dollars
from {{ source('raw', 'orders') }}`)}

<h3>Macros that return SQL</h3>
${codeBlock('sql', `{# macros/safe_divide.sql #}
{% macro safe_divide(numerator, denominator) %}
    case when {{ denominator }} = 0 then null
         else {{ numerator }} / {{ denominator }}
    end
{% endmacro %}`)}

<h3>Control flow in models</h3>
${codeBlock('sql', `-- models/marts/fct_orders.sql
select
    order_id,
    {% if target.name == 'prod' %}
        -- Expensive join only runs in production
        c.lifetime_value
    {% else %}
        null as lifetime_value
    {% endif %}
from {{ ref('stg_orders') }}
{% if target.name == 'dev' %}
limit 1000   -- cheap dev runs
{% endif %}`)}

<h3>Packages: pre-built macros</h3>
${codeBlock('yaml', `# packages.yml
packages:
  - package: dbt-labs/dbt_utils
    version: [">=1.0.0"]
  - package: calogica/dbt_date
    version: [">=0.9.0"]`)}
${codeBlock('bash', `dbt deps   # installs packages into dbt_packages/`)}
${codeBlock('sql', `-- Using dbt_utils
select {{ dbt_utils.generate_surrogate_key(['order_id', 'line_item_id']) }} as sk,
       ...
from {{ ref('stg_order_items') }}`)}

${callout('tip', 'Macros are best used for DRY SQL patterns you repeat across 3+ models. For one-off logic, a CTE in the model itself is cleaner and easier to debug.')}`;
}

function renderSeeds() {
  return `
<h3>What are seeds?</h3>
<p>Seeds are static CSV files in the <code>seeds/</code> folder that dbt loads into your warehouse as tables. They are perfect for small lookup tables that don't change often.</p>

<h3>Creating a seed</h3>
${codeBlock('csv', `# seeds/country_codes.csv
country_code,country_name,region
US,United States,North America
GB,United Kingdom,Europe
DE,Germany,Europe
AU,Australia,Asia Pacific
CA,Canada,North America`)}
${codeBlock('bash', `dbt seed            # loads all CSV files into the warehouse
dbt seed --select country_codes    # load one seed`)}

<h3>Referencing a seed</h3>
${codeBlock('sql', `-- models/staging/stg_customers.sql
select
    c.customer_id,
    c.email,
    c.country_code,
    cc.country_name,
    cc.region
from {{ source('raw', 'customers') }} c
left join {{ ref('country_codes') }} cc using (country_code)`)}
<p>Seeds are referenced with <code>{{ ref() }}</code> just like models.</p>

<h3>Configuring seed types</h3>
${codeBlock('yaml', `# dbt_project.yml
seeds:
  my_project:
    country_codes:
      +column_types:
        country_code: varchar(2)
        country_name: varchar(100)
        region: varchar(50)`)}

<h3>When to use seeds (and when not to)</h3>
${compareTable('Good use cases', 'Bad use cases',
  [
    ['Country/currency code lookups', 'Tables with >10,000 rows'],
    ['Static mapping tables', 'Data that changes daily'],
    ['Test fixtures for CI', 'Data owned by another system'],
    ['Manual overrides (e.g., cost rates)', 'Anything loaded by Fivetran/Airbyte'],
  ]
)}

${callout('warning', 'Seeds are version-controlled in Git. This means they are ideal for data that <em>should</em> be version-controlled — approved mappings, fixed rates, manually-curated lists. If the data changes frequently, use a source instead.')}

<h3>Seed best practices</h3>
${codeBlock('yaml', `# models/seeds/_seeds_schema.yml
version: 2
seeds:
  - name: country_codes
    description: "ISO 3166-1 country code lookup table"
    columns:
      - name: country_code
        tests:
          - unique
          - not_null`)}`;
}

function renderBuildPipeline() {
  return `
<h3>dbt build: the single command</h3>
<p><code>dbt build</code> runs seeds → snapshots → models → tests in DAG order. If a model's tests fail, no downstream models run. Use this in production and CI.</p>
${codeBlock('bash', `dbt build                        # build everything
dbt build --select +fct_orders   # build fct_orders and all ancestors
dbt build --select tag:daily     # build models tagged 'daily'`)}

<h3>Node selection operators</h3>
${codeBlock('bash', `# Prefix operators
dbt run --select +model_name      # model + all ancestors
dbt run --select model_name+      # model + all descendants
dbt run --select 2+model_name     # model + 2 levels of ancestors

# Set operators
dbt run --select model_a model_b                    # union
dbt run --select "model_a,model_b"                  # intersection (comma = AND)
dbt run --exclude stg_orders                        # exclude

# Selectors
dbt run --select source:raw                        # all models using raw source
dbt run --select tag:nightly                       # models with this tag
dbt run --select config.materialized:incremental   # all incremental models
dbt run --select path:models/marts/                # all models in a folder

# State-based (for CI)
dbt run --select state:modified+                   # changed + descendants
dbt run --select state:new                         # new models only`)}

<h3>Tags</h3>
${codeBlock('yaml', `# dbt_project.yml
models:
  my_project:
    marts:
      +tags: ['daily', 'marts']
    marts/finance:
      +tags: ['finance']`)}
${codeBlock('sql', `-- Or inline in a model config block:
{{ config(tags=['nightly', 'critical']) }}`)}

<h3>Production run patterns</h3>
${codeBlock('bash', `# Full refresh (rebuild incremental from scratch)
dbt build --full-refresh

# CI slim run (only changed + downstream)
dbt build --select state:modified+ --defer --state ./prod-artifacts

# Morning run: only daily-tagged models
dbt build --select tag:daily

# Finance team run: only their models
dbt build --select path:models/marts/finance`)}

<h3>Artifacts</h3>
<p>After every dbt run, three JSON files appear in <code>target/</code>:</p>
${compareTable('File', 'Contents',
  [
    ['<code>manifest.json</code>', 'Complete graph of all nodes, configs, descriptions'],
    ['<code>run_results.json</code>', 'Status, timing, row counts for last run'],
    ['<code>catalog.json</code>', 'Column types and row counts (after <code>dbt docs generate</code>)'],
  ]
)}
${callout('tip', 'Commit <code>target/manifest.json</code> from production runs to an artifact store (S3, GCS). CI jobs can compare against this artifact with <code>--state</code> for slim CI.')}`;
}

// ── ADVANCED RENDERS ────────────────────────────────────────────────────────

function renderIncremental() {
  return `
<h3>The incremental problem</h3>
<p>Rebuilding a 10-billion-row event table every hour is wasteful and slow. Incremental models solve this by processing only new or changed rows.</p>

<h3>How incremental works</h3>
<ol>
  <li><strong>First run:</strong> <code>CREATE TABLE AS SELECT * FROM ...</code> (full build)</li>
  <li><strong>Subsequent runs:</strong> filters to new rows, then <code>INSERT</code> or <code>MERGE</code></li>
</ol>
${codeBlock('sql', `{{ config(
    materialized='incremental',
    unique_key='event_id',
    incremental_strategy='merge'
) }}

select
    event_id,
    user_id,
    event_type,
    occurred_at
from {{ source('raw', 'events') }}

{% if is_incremental() %}
where occurred_at > (select max(occurred_at) from {{ this }})
{% endif %}`)}

<h3>Incremental strategies</h3>
${compareTable('Strategy', 'Behaviour',
  [
    ['<code>append</code>', 'INSERT new rows. No dedup. Fast. For immutable events.'],
    ['<code>merge</code>', 'MERGE on unique_key. Handles late-arriving updates. Most common.'],
    ['<code>delete+insert</code>', 'DELETE partition, then INSERT. Good for date-partitioned tables.'],
    ['<code>insert_overwrite</code>', 'BigQuery/Spark: overwrite matching partitions.'],
  ]
)}

<h3>The lookback window pattern</h3>
<p>Events can arrive late. A naive <code>max(occurred_at)</code> filter misses them. Use a lookback window:</p>
${codeBlock('sql', `{% if is_incremental() %}
where occurred_at >= (
    select dateadd('day', -3, max(occurred_at))  -- 3-day lookback
    from {{ this }}
)
{% endif %}`)}

<h3>Partition-based incremental (BigQuery)</h3>
${codeBlock('sql', `{{ config(
    materialized='incremental',
    incremental_strategy='insert_overwrite',
    partition_by={
        'field': 'event_date',
        'data_type': 'date',
        'granularity': 'day'
    },
    cluster_by=['user_id', 'event_type']
) }}

select
    event_id,
    date(occurred_at) as event_date,
    user_id,
    event_type
from {{ source('raw', 'events') }}

{% if is_incremental() %}
where date(occurred_at) >= date_sub(current_date(), interval 3 day)
{% endif %}`)}

<h3>Full refresh</h3>
${codeBlock('bash', `# Rebuild the incremental table from scratch:
dbt run --full-refresh --select fct_events`)}
${callout('warning', 'On full refresh, dbt drops and recreates the table. Schedule full refreshes weekly or monthly to fix data quality issues, late arrivals older than your lookback window, and schema drift.')}

<h3>on_schema_change</h3>
${codeBlock('sql', `{{ config(
    materialized='incremental',
    on_schema_change='sync_all_columns'   # add/remove columns automatically
) }}
-- Options: 'ignore' (default) | 'fail' | 'append_new_columns' | 'sync_all_columns'`)}`;
}

function renderSnapshots() {
  return `
<h3>What is a snapshot?</h3>
<p>A snapshot captures the historical state of a mutable table over time — implementing <strong>Slowly Changing Dimension Type 2 (SCD2)</strong> automatically. Every time a row changes, dbt adds a new version with <code>dbt_valid_from</code> and <code>dbt_valid_to</code> timestamps.</p>

<h3>Creating a snapshot</h3>
${codeBlock('sql', `{# snapshots/snap_customers.sql #}
{% snapshot snap_customers %}

{{ config(
    target_schema='snapshots',
    unique_key='customer_id',
    strategy='timestamp',
    updated_at='updated_at'
) }}

select
    customer_id,
    email,
    plan,
    status,
    updated_at
from {{ source('raw', 'customers') }}

{% endsnapshot %}`)}
${codeBlock('bash', `dbt snapshot   # runs all snapshots`)}

<h3>What the snapshot table looks like</h3>
${codeBlock('sql', `-- After first run (customer on 'free' plan):
-- customer_id | plan  | dbt_valid_from      | dbt_valid_to
-- 42          | free  | 2024-01-01 00:00:00 | null

-- After customer upgrades to 'pro':
-- customer_id | plan  | dbt_valid_from      | dbt_valid_to
-- 42          | free  | 2024-01-01 00:00:00 | 2024-03-15 14:22:00
-- 42          | pro   | 2024-03-15 14:22:00 | null`)}
<p>The row with <code>dbt_valid_to IS NULL</code> is always the current state.</p>

<h3>Snapshot strategies</h3>
${compareTable('Strategy', 'When to use',
  [
    ['<code>timestamp</code>', 'Source has a reliable <code>updated_at</code> column'],
    ['<code>check</code>', 'No updated_at; dbt compares column values to detect changes'],
  ]
)}
${codeBlock('sql', `{# Check strategy: monitor specific columns #}
{{ config(
    strategy='check',
    check_cols=['plan', 'status', 'email']
) }}`)}

<h3>Using snapshots in models</h3>
${codeBlock('sql', `-- Get each customer's plan at the time of their order
select
    o.order_id,
    o.ordered_at,
    s.plan as plan_at_order_time
from {{ ref('fct_orders') }} o
join {{ ref('snap_customers') }} s
    on o.customer_id = s.customer_id
    and o.ordered_at >= s.dbt_valid_from
    and (o.ordered_at < s.dbt_valid_to or s.dbt_valid_to is null)`)}

${callout('tip', 'Run snapshots before your models in your orchestration pipeline. The snapshot table is a source of truth for historical state — models that depend on it will automatically use the latest version.')}`;
}

function renderPackages() {
  return `
<h3>dbt packages</h3>
<p>Packages are dbt projects you install as dependencies — they bring in pre-built macros, models, and tests. Install them with <code>dbt deps</code>.</p>
${codeBlock('yaml', `# packages.yml
packages:
  - package: dbt-labs/dbt_utils
    version: [">=1.3.0"]
  - package: dbt-labs/audit_helper
    version: [">=0.9.0"]
  - package: calogica/dbt_date
    version: [">=0.9.0"]
  - package: dbt-labs/dbt_project_evaluator
    version: [">=0.8.0"]`)}
${codeBlock('bash', `dbt deps    # installs into dbt_packages/ (add to .gitignore)`)}

<h3>dbt_utils highlights</h3>
${codeBlock('sql', `-- Surrogate keys
select
    {{ dbt_utils.generate_surrogate_key(['order_id', 'line_item_id']) }} as sk
from {{ ref('stg_order_items') }}

-- Date spine (generate a row for every day in a range)
{{ dbt_utils.date_spine(
    datepart="day",
    start_date="cast('2023-01-01' as date)",
    end_date="current_date()"
) }}

-- Star schema unpivot
{{ dbt_utils.unpivot(
    relation=ref('stg_metrics'),
    cast_to='float64',
    exclude=['date', 'region']
) }}`)}

<h3>Writing advanced macros</h3>
${codeBlock('sql', `{# macros/generate_schema_name.sql #}
{# Override dbt's default schema naming for multi-environment support #}
{% macro generate_schema_name(custom_schema_name, node) -%}
    {%- set default_schema = target.schema -%}
    {%- if custom_schema_name is none -%}
        {{ default_schema }}
    {%- elif target.name == 'prod' -%}
        {{ custom_schema_name | trim }}
    {%- else -%}
        {{ default_schema }}_{{ custom_schema_name | trim }}
    {%- endif -%}
{%- endmacro %}`)}

<h3>Macro arguments and defaults</h3>
${codeBlock('sql', `{% macro limit_dev(sql, dev_limit=500) %}
    {{ sql }}
    {% if target.name != 'prod' %}
    limit {{ dev_limit }}
    {% endif %}
{% endmacro %}

{# Usage: #}
select * from {{ ref('large_table') }}
{{ limit_dev(sql='', dev_limit=100) }}`)}

<h3>audit_helper: comparing model versions</h3>
${codeBlock('sql', `{# analyses/audit_fct_orders.sql #}
{{ audit_helper.compare_relations(
    a_relation=ref('fct_orders'),      -- new version
    b_relation=ref('fct_orders_v1'),   -- old version
    primary_key='order_id'
) }}`)}

${callout('tip', 'Before replacing a model with a new version, use <code>audit_helper.compare_relations</code> to quantify row count changes, column value diffs, and new/missing keys.')}`;
}

function renderAdvancedTesting() {
  return `
<h3>Beyond generic tests</h3>
<p>The four built-in generic tests (unique, not_null, accepted_values, relationships) cover the basics. Production data pipelines need more.</p>

<h3>Custom generic tests</h3>
${codeBlock('sql', `{# tests/generic/test_is_positive.sql #}
{% test is_positive(model, column_name) %}
select *
from {{ model }}
where {{ column_name }} <= 0
{% endtest %}`)}
${codeBlock('yaml', `# Use it like a built-in test:
columns:
  - name: amount_dollars
    tests:
      - is_positive`)}

<h3>dbt_utils data tests</h3>
${codeBlock('yaml', `columns:
  - name: email
    tests:
      - dbt_utils.expression_is_true:
          expression: "email like '%@%.%'"
  - name: percentage
    tests:
      - dbt_utils.expression_is_true:
          expression: "percentage between 0 and 100"

models:
  - name: fct_orders
    tests:
      - dbt_utils.equal_rowcount:
          compare_model: ref('stg_orders')
      - dbt_utils.unique_combination_of_columns:
          combination_of_columns:
            - order_id
            - line_item_id`)}

<h3>Test severity and thresholds</h3>
${codeBlock('yaml', `models:
  - name: fct_orders
    tests:
      - not_null:
          column_name: amount_dollars
          severity: warn
          config:
            error_if: ">100"     # fail if more than 100 null rows
            warn_if: ">10"       # warn if more than 10 null rows`)}

<h3>Store test failures</h3>
${codeBlock('yaml', `# dbt_project.yml
tests:
  my_project:
    +store_failures: true    # store failing rows in a table
    +store_failures_as: view # or 'table'`)}
${codeBlock('bash', `# Failing rows stored in: <schema>_dbt_test__audit.<test_name>
dbt test
# Inspect failures:
# select * from analytics_dbt_test__audit.not_null_fct_orders_amount_dollars`)}

<h3>Elementary: data observability</h3>
${codeBlock('yaml', `packages:
  - package: elementary-data/elementary
    version: [">=0.13.0"]`)}
${codeBlock('bash', `dbt run --select elementary
edr report    # generates data quality report with anomaly detection`)}

${callout('tip', 'Treat tests as documentation. A column with <code>not_null</code> + <code>unique</code> + <code>accepted_values</code> tells the next engineer everything they need to know about that field — without reading a wiki.')}`;
}

function renderPerformance() {
  return `
<h3>Query performance in dbt</h3>
<p>dbt gives you the SQL — the warehouse executes it. Performance optimisation happens at two levels: how you write models, and how you configure their materialisation.</p>

<h3>Partitioning (BigQuery)</h3>
${codeBlock('sql', `{{ config(
    materialized='table',
    partition_by={
        'field': 'order_date',
        'data_type': 'date',
        'granularity': 'day'
    }
) }}

-- Always filter on the partition key in downstream queries:
-- WHERE order_date BETWEEN '2024-01-01' AND '2024-01-31'
-- → scans only 31 partitions instead of the full table`)}

<h3>Clustering (BigQuery / Snowflake)</h3>
${codeBlock('sql', `{{ config(
    materialized='table',
    partition_by={'field': 'order_date', 'data_type': 'date'},
    cluster_by=['customer_id', 'status']   -- micro-partition pruning
) }}`)}

<h3>Sort and dist keys (Redshift)</h3>
${codeBlock('sql', `{{ config(
    materialized='table',
    sort=['order_date', 'customer_id'],
    dist='customer_id'
) }}`)}

<h3>Ephemeral models vs views vs tables</h3>
<p>For large intermediate layers, switching from <code>view</code> to <code>table</code> can dramatically improve the performance of everything downstream:</p>
${codeBlock('bash', `# Profile a model to see its compiled SQL and run time:
dbt run --select int_orders_enriched
# Check run_results.json for timing, or use warehouse query history`)}

<h3>Model-level profiling pattern</h3>
${codeBlock('sql', `-- Find your most expensive models:
-- In BigQuery: INFORMATION_SCHEMA.JOBS
-- In Snowflake: ACCOUNT_USAGE.QUERY_HISTORY

select
    query_text,
    total_elapsed_time / 1000 as seconds,
    bytes_scanned / 1e9 as gb_scanned
from snowflake.account_usage.query_history
where query_text like '%fct_%'
order by total_elapsed_time desc
limit 20`)}

<h3>Warehouse-specific settings in dbt</h3>
${codeBlock('sql', `{# BigQuery: set query timeout and slot reservation #}
{{ config(
    hours_to_expiration=72,
    labels={'team': 'analytics', 'cost_center': 'data'},
    job_execution_timeout_seconds=600
) }}`)}

${callout('tip', 'The biggest performance gains usually come from: (1) adding partitioning to large tables, (2) materialising slow ephemeral chains as views or tables, (3) pushing aggregations as close to the source as possible.')}`;
}

function renderCICD() {
  return `
<h3>Why CI/CD for dbt?</h3>
<p>Untested SQL going to production breaks dashboards. A CI/CD pipeline runs <code>dbt build</code> on every pull request — catching broken models, failing tests, and compilation errors before they reach production.</p>

<h3>Slim CI with state comparison</h3>
<p>Running a full dbt build in CI is slow and expensive. <strong>Slim CI</strong> only builds models that changed and their descendants:</p>
${codeBlock('bash', `# In CI (GitHub Actions, etc.):
# 1. Download production manifest artifact
dbt run-operation clone_artifacts --args '{path: s3://my-bucket/prod/}'

# 2. Run only changed models and their downstream dependencies
dbt build --select state:modified+ --defer --state ./prod-artifacts`)}
<p><code>--defer</code> tells dbt to use production results for unmodified upstream models instead of rebuilding them.</p>

<h3>GitHub Actions workflow</h3>
${codeBlock('yaml', `# .github/workflows/ci.yml
name: dbt CI

on:
  pull_request:
    branches: [main]

jobs:
  dbt-ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Install dbt
        run: pip install dbt-bigquery

      - name: Download prod manifest
        run: |
          gsutil cp gs://my-artifacts/prod/manifest.json ./prod-artifacts/

      - name: dbt deps
        run: dbt deps

      - name: dbt build (slim CI)
        run: |
          dbt build \\
            --select state:modified+ \\
            --defer \\
            --state ./prod-artifacts
        env:
          DBT_PROFILES_DIR: .
          GOOGLE_APPLICATION_CREDENTIALS: /tmp/sa.json`)}

<h3>CI environment variables</h3>
${codeBlock('yaml', `# profiles.yml (committed, no credentials)
my_project:
  target: ci
  outputs:
    ci:
      type: bigquery
      method: service-account
      project: "{{ env_var('GCP_PROJECT') }}"
      dataset: "dbt_ci_{{ env_var('PR_NUMBER', 'manual') }}"
      keyfile: "{{ env_var('GOOGLE_APPLICATION_CREDENTIALS') }}"`)}

<h3>Deployment to production</h3>
${codeBlock('yaml', `# .github/workflows/deploy.yml
on:
  push:
    branches: [main]

jobs:
  dbt-prod:
    steps:
      - name: dbt build (full production)
        run: dbt build --target prod

      - name: Upload manifest artifact
        run: gsutil cp target/manifest.json gs://my-artifacts/prod/`)}

${callout('tip', 'Always upload the production <code>manifest.json</code> after a successful deploy. This is the "state" file that slim CI compares against. Without it, slim CI falls back to a full build.')}`;
}

function renderCloud() {
  return `
<h3>dbt Cloud overview</h3>
<p>dbt Cloud is a managed service from dbt Labs that wraps dbt Core with a web IDE, scheduler, CI/CD, and the semantic layer. It's the fastest path to production for teams that don't want to manage infrastructure.</p>

<h3>dbt Cloud vs self-hosted</h3>
${compareTable('dbt Cloud', 'dbt Core + self-hosted',
  [
    ['Browser IDE with autocomplete', 'VS Code / any editor'],
    ['Built-in scheduler (cron or event-based)', 'Airflow / Dagster / Prefect'],
    ['Native GitHub/GitLab CI', 'Custom GitHub Actions'],
    ['Semantic layer (metrics)', 'Manual metrics models'],
    ['$50–200+/month per seat', 'Infra costs only'],
    ['Managed upgrades', 'You manage dbt versions'],
  ]
)}

<h3>Orchestration options with dbt Core</h3>
${codeBlock('python', `# Airflow: dbt BashOperator
from airflow.operators.bash import BashOperator

run_dbt = BashOperator(
    task_id='dbt_run',
    bash_command='dbt build --target prod',
    dag=dag
)

# Airflow: dbt-airflow provider (per-model tasks)
from dbt_airflow import DbtTaskGroup

with dag:
    dbt_tg = DbtTaskGroup(
        group_id='dbt',
        project_config=ProjectConfig('/dbt/project'),
        profile_config=ProfileConfig(...)
    )`)}

${codeBlock('python', `# Dagster: dagster-dbt integration
from dagster_dbt import DbtCliResource, dbt_assets

@dbt_assets(manifest=Path("target/manifest.json"))
def my_dbt_assets(context, dbt: DbtCliResource):
    yield from dbt.cli(["build"], context=context).stream()`)}

<h3>dbt Cloud jobs</h3>
<p>In dbt Cloud, a <strong>job</strong> is a saved set of dbt commands with a trigger:</p>
${compareTable('Job type', 'Trigger',
  [
    ['Scheduled', 'Cron expression (e.g., every 6 hours)'],
    ['CI job', 'Pull request opened/updated'],
    ['Merge job', 'Code merged to main'],
    ['API trigger', 'Webhook from Fivetran/Airbyte after sync'],
  ]
)}

<h3>Environment separation</h3>
${codeBlock('yaml', `# dbt Cloud environments map to profiles.yml targets:
# Development → personal schema (dbt_alice)
# Staging → staging schema (analytics_staging)
# Production → production schema (analytics)

# In dbt Cloud: each environment has its own
# - warehouse credentials
# - dbt version
# - default schema`)}

${callout('tip', 'If you are starting out, use dbt Cloud\'s free tier for development and a scheduled job for production. Migrate to Airflow/Dagster when you need complex dependencies, SLAs, or integration with non-dbt tasks.')}`;
}

function renderProduction() {
  return `
<h3>Production-grade dbt patterns</h3>
<p>Production means: runs reliably every day, failures are caught quickly, schema changes don't break downstream consumers, and new engineers can onboard without asking questions.</p>

<h3>Schema naming convention</h3>
${codeBlock('sql', `{# macros/generate_schema_name.sql #}
{# In dev: dbt_alice_staging, dbt_alice_marts  #}
{# In prod: staging, marts                     #}
{% macro generate_schema_name(custom_schema_name, node) -%}
    {%- set default_schema = target.schema -%}
    {%- if custom_schema_name is none -%}
        {{ default_schema }}
    {%- elif target.name == 'prod' -%}
        {{ custom_schema_name | trim }}
    {%- else -%}
        {{ default_schema }}_{{ custom_schema_name | trim }}
    {%- endif -%}
{%- endmacro %}`)}

<h3>Alerting on failures</h3>
${codeBlock('yaml', `# dbt_project.yml: configure on-run-end hooks
on-run-end:
  - "{{ alert_on_failure() }}"  # custom macro that posts to Slack`)}
${codeBlock('sql', `{# macros/alert_on_failure.sql #}
{% macro alert_on_failure() %}
{% if execute %}
{% set failed = results | selectattr('status', 'equalto', 'error') | list %}
{% if failed | length > 0 %}
{{ log("ALERT: " ~ failed | length ~ " models failed", info=true) }}
{# In practice: call a Slack webhook via an HTTP request macro #}
{% endif %}
{% endif %}
{% endmacro %}`)}

<h3>Model governance checklist</h3>
${codeBlock('yaml', `# Every mart model should have:
models:
  - name: fct_orders
    description: "One row per order. Owner: analytics-eng."   # ← description
    config:
      contract:
        enforced: true         # ← data contract
    tests:
      - dbt_utils.unique_combination_of_columns:  # ← grain test
          combination_of_columns: [order_id]
    columns:
      - name: order_id
        description: "..."
        tests: [unique, not_null]   # ← column tests`)}

<h3>Project evaluator</h3>
${codeBlock('bash', `# Install dbt_project_evaluator to enforce best practices:
# packages.yml: dbt-labs/dbt_project_evaluator

dbt build --select package:dbt_project_evaluator
# Reports: missing docs, missing tests, direct source refs, root models, etc.`)}

<h3>Blue/green deployment</h3>
${codeBlock('bash', `# Build into a staging schema first, then swap:
dbt build --target prod-staging    # writes to analytics_staging.*

# If all tests pass, swap schemas:
# (BigQuery: dataset copy + rename)
# (Snowflake: CREATE OR REPLACE SCHEMA ... CLONE)`)}

${callout('tip', 'The most important production habit: <code>dbt build</code> (not <code>dbt run</code>) in production. Tests running in DAG order prevent corrupt data from propagating downstream.')}`;
}

// ── REFERENCE RENDERS ───────────────────────────────────────────────────────

function renderCliRef() {
  return `
<h3>Project commands</h3>
${codeBlock('bash', `dbt init [project_name]      # create a new project
dbt debug                    # test connection + config
dbt deps                     # install packages from packages.yml
dbt clean                    # delete target/ and dbt_packages/`)}

<h3>Run commands</h3>
${codeBlock('bash', `dbt run                      # run all models
dbt run --select <selector>  # run selected models
dbt run --full-refresh       # rebuild incremental tables from scratch
dbt run --target prod        # use a specific profile target
dbt run --threads 8          # parallelism (default: 4)

dbt test                     # run all tests
dbt test --select <selector>

dbt build                    # run + test in DAG order (preferred)
dbt build --select <selector>

dbt seed                     # load CSV seeds
dbt snapshot                 # run all snapshots
dbt source freshness         # check source data freshness`)}

<h3>Documentation commands</h3>
${codeBlock('bash', `dbt docs generate            # compile docs + catalog
dbt docs serve               # serve at http://localhost:8080`)}

<h3>Utility commands</h3>
${codeBlock('bash', `dbt compile                  # compile SQL without running
dbt compile --select <model> # see compiled SQL for one model
dbt ls                       # list all models/tests/etc.
dbt ls --select tag:daily    # list filtered nodes
dbt parse                    # validate YAML/SQL syntax

dbt run-operation <macro>    # run a macro directly
dbt run-operation generate_schema_name`)}

<h3>Node selection</h3>
${codeBlock('bash', `# Ancestor/descendant operators
+model_name           # model + all ancestors
model_name+           # model + all descendants
2+model_name          # model + 2 levels of ancestors
model_name+1          # model + 1 level of descendants

# Wildcards
staging.*             # all models in staging/ folder
models/marts/**/*     # path glob

# Selectors
source:raw.*          # all models sourcing from 'raw'
tag:daily             # models tagged 'daily'
config.materialized:incremental

# State (CI)
state:modified        # changed nodes vs --state manifest
state:modified+       # changed + descendants
state:new             # new nodes only

# Set operations
modelA modelB         # union
modelA,modelB         # intersection
dbt run --exclude stg_orders  # exclusion`)}

<h3>Environment variables</h3>
${codeBlock('bash', `# In profiles.yml / dbt_project.yml:
{{ env_var('MY_VAR') }}             # required
{{ env_var('MY_VAR', 'default') }}  # with default

# Export before running:
export DBT_PROFILES_DIR=/path/to/dir
export DBT_TARGET=prod`)}`;
}

function renderYamlRef() {
  return `
<h3>dbt_project.yml</h3>
${codeBlock('yaml', `name: 'my_project'              # project name (no spaces)
version: '1.0.0'
profile: 'my_profile'           # matches key in profiles.yml

config-version: 2               # always 2 for dbt >= 1.0

# Paths
model-paths: ["models"]
seed-paths: ["seeds"]
test-paths: ["tests"]
analysis-paths: ["analyses"]
macro-paths: ["macros"]
snapshot-paths: ["snapshots"]
docs-paths: ["docs"]

# Model config (can override per-subdirectory)
models:
  my_project:
    +materialized: view         # default for all models
    staging:
      +materialized: view
      +schema: staging          # generates schema: <target>_staging
      +tags: ['staging']
    intermediate:
      +materialized: ephemeral
    marts:
      +materialized: table
      +persist_docs:
        relation: true
        columns: true
      core:
        +tags: ['daily', 'core']

# Seed config
seeds:
  my_project:
    +schema: seeds
    country_codes:
      +column_types:
        country_code: varchar(2)`)}

<h3>schema.yml (models)</h3>
${codeBlock('yaml', `version: 2

models:
  - name: fct_orders
    description: "One row per order"
    config:
      materialized: table
      tags: ['daily']
      contract:
        enforced: true
    tests:
      - dbt_utils.unique_combination_of_columns:
          combination_of_columns: [order_id]
    columns:
      - name: order_id
        description: "Unique order identifier"
        data_type: int64
        tests:
          - unique
          - not_null
      - name: status
        tests:
          - accepted_values:
              values: ['placed','shipped','delivered','cancelled']
              severity: warn`)}

<h3>schema.yml (sources)</h3>
${codeBlock('yaml', `version: 2

sources:
  - name: raw
    database: my_project
    schema: raw_data
    loader: fivetran
    loaded_at_field: _fivetran_synced

    freshness:
      warn_after: {count: 12, period: hour}
      error_after: {count: 24, period: hour}

    tables:
      - name: orders
        description: "Raw orders from transactional DB"
        identifier: orders_raw   # actual table name if different from 'name'
        columns:
          - name: id
            tests: [unique, not_null]
          - name: status
            tests:
              - accepted_values:
                  values: ['placed','shipped','delivered','cancelled']`)}

<h3>packages.yml</h3>
${codeBlock('yaml', `packages:
  - package: dbt-labs/dbt_utils
    version: [">=1.3.0", "<2.0.0"]

  - package: calogica/dbt_date
    version: [">=0.9.0"]

  # Git package (less common)
  - git: "https://github.com/my-org/my-dbt-package.git"
    revision: v1.2.0`)}`;
}

function renderJinjaRef() {
  return `
<h3>Syntax</h3>
${codeBlock('django', `{{ expression }}       {# outputs a value #}
{% statement %}        {# logic: if, for, set, macro, call #}
{# comment #}          {# not rendered #}
{%- -%}                {# strip surrounding whitespace #}`)}

<h3>Context variables</h3>
${codeBlock('django', `{{ this }}              {# current model relation (schema.name) #}
{{ model }}            {# current model node object #}
{{ target.name }}      {# active profile target: dev/prod/ci #}
{{ target.schema }}    {# active schema #}
{{ target.database }}  {# active database #}
{{ env_var('VAR') }}   {# environment variable #}
{{ run_started_at }}   {# timestamp of the current run #}`)}

<h3>Control flow</h3>
${codeBlock('django', `{% if condition %}
    ...
{% elif other_condition %}
    ...
{% else %}
    ...
{% endif %}

{% for item in list %}
    {{ item }}
    {{ loop.index }}       {# 1-based counter #}
    {{ loop.index0 }}      {# 0-based counter #}
    {{ loop.first }}       {# boolean #}
    {{ loop.last }}        {# boolean #}
{% endfor %}

{% set my_var = 'value' %}
{% set my_list = ['a', 'b', 'c'] %}
{% set my_dict = {'key': 'value'} %}`)}

<h3>dbt functions</h3>
${codeBlock('django', `{{ ref('model_name') }}                    {# reference a model #}
{{ ref('model_name', v=2) }}              {# reference a versioned model #}
{{ source('source_name', 'table_name') }} {# reference a source #}
{{ config(materialized='table') }}        {# inline config #}
{{ is_incremental() }}                    {# true if incremental mode #}

{{ log("debug message", info=true) }}    {# print to console #}`)}

<h3>Filters</h3>
${codeBlock('django', `{{ 'hello' | upper }}          {# HELLO #}
{{ 'hello' | replace('l','x') }} {# hexxo #}
{{ list | join(', ') }}         {# a, b, c #}
{{ list | length }}             {# 3 #}
{{ value | default('n/a') }}    {# fallback if undefined #}
{{ value | trim }}              {# strip whitespace #}
{{ list | selectattr('active') | list }}  {# filter objects #}`)}

<h3>Macro definition</h3>
${codeBlock('django', `{% macro my_macro(arg1, arg2='default') %}
    select {{ arg1 }}, {{ arg2 }}
{% endmacro %}

{# Call it: #}
{{ my_macro('column_name') }}
{{ my_macro('col', arg2='other') }}`)}

<h3>Common patterns</h3>
${codeBlock('django', `{# Dynamic column list #}
{% set cols = ['revenue', 'cost', 'margin'] %}
select
{% for col in cols %}
    sum({{ col }}) as total_{{ col }}{{ ',' if not loop.last }}
{% endfor %}

{# Conditional dev limit #}
{% if target.name != 'prod' %}
limit 1000
{% endif %}

{# Safe incremental filter #}
{% if is_incremental() %}
where updated_at > (select max(updated_at) from {{ this }})
{% endif %}`)}`;
}

function renderGlossary() {
  const terms = [
    ['Analytics Engineer', 'A data professional who builds transformation pipelines using SQL and dbt, bridging data engineering and data analysis.'],
    ['Adapter', 'A dbt plugin that translates dbt commands to warehouse-specific SQL (e.g., dbt-bigquery, dbt-snowflake).'],
    ['Artifact', 'JSON files produced by dbt runs: manifest.json, run_results.json, catalog.json.'],
    ['DAG', 'Directed Acyclic Graph — the dependency graph dbt builds from ref() calls. Models run in topological order.'],
    ['dbt build', 'Runs seeds, snapshots, models, and tests in DAG order. Preferred over dbt run for production.'],
    ['dbt Cloud', 'Managed SaaS offering from dbt Labs with IDE, scheduler, and CI/CD built in.'],
    ['dbt Core', 'The open-source CLI. Free, self-hosted, integrates with any orchestration tool.'],
    ['dbt deps', 'Installs packages listed in packages.yml into dbt_packages/.'],
    ['Dimension (dim_)', 'A table describing entities (customers, products). Usually stable, slowly changing.'],
    ['ELT', 'Extract → Load → Transform. Load raw data first, transform inside the warehouse using SQL.'],
    ['ETL', 'Extract → Transform → Load. Transform data outside the warehouse before loading.'],
    ['Ephemeral', 'A materialization that inlines a model as a CTE — no table or view is created in the warehouse.'],
    ['Fact table (fct_)', 'A table recording events or transactions (orders, sessions). Usually large, append-only.'],
    ['Full refresh', 'Flag (--full-refresh) that forces incremental models to drop and rebuild from scratch.'],
    ['Generic test', 'A parameterised test applied via YAML: unique, not_null, accepted_values, relationships.'],
    ['Grain', 'What one row represents in a model. e.g., "one row per order" or "one row per customer per day".'],
    ['Incremental', 'A materialization that only processes new/changed rows on subsequent runs.'],
    ['is_incremental()', 'Jinja function that returns true when a model is running in incremental mode (not full-refresh).'],
    ['Jinja', 'Python-based templating language used in dbt for dynamic SQL: {{ }}, {% %}, macros.'],
    ['Macro', 'A reusable Jinja function defined in macros/ that returns SQL strings.'],
    ['Manifest', 'target/manifest.json — complete compiled graph of all nodes, used for slim CI state comparison.'],
    ['Mart', 'A BI-ready modelled dataset. Named fct_ (facts) or dim_ (dimensions). Lives in marts/ layer.'],
    ['Materialization', 'How dbt writes a model: view, table, incremental, or ephemeral.'],
    ['Model', 'A .sql file in models/ containing a single SELECT. The core unit of dbt.'],
    ['Node', 'Any object in the dbt DAG: model, test, seed, snapshot, source, or exposure.'],
    ['on_schema_change', 'Config option controlling what happens to an incremental table when columns change.'],
    ['Package', 'A dbt project installed as a dependency, providing pre-built macros, models, and tests.'],
    ['Profile', 'Connection config in ~/.dbt/profiles.yml mapping project → warehouse credentials.'],
    ['ref()', 'Jinja function to reference another dbt model. Creates a DAG edge and resolves the correct schema.'],
    ['Run results', 'target/run_results.json — status, timing, row counts for the last dbt invocation.'],
    ['SCD Type 2', 'Slowly Changing Dimension Type 2 — tracking row history with valid_from/valid_to timestamps.'],
    ['Schema', 'A namespace in a warehouse (Snowflake/Redshift) or a dataset (BigQuery).'],
    ['Seed', 'A CSV file in seeds/ that dbt loads into the warehouse as a static table.'],
    ['Selector', 'Node selection syntax: model names, tags, paths, config properties, state: prefix.'],
    ['Singular test', 'A SQL file in tests/ that returns rows only when the test fails.'],
    ['Slim CI', 'CI pattern using --select state:modified+ --defer to only build changed models.'],
    ['Snapshot', 'A dbt object in snapshots/ that implements SCD2 history tracking on a mutable source table.'],
    ['source()', 'Jinja function to reference a raw source table, enabling freshness checks and lineage tracking.'],
    ['Sources', 'Raw tables declared in _sources.yml that dbt reads via {{ source() }}.'],
    ['Staging', 'First transformation layer: 1:1 with sources, light cleaning only, no business logic.'],
    ['State', 'A saved manifest.json used with --state to compare current code against a past run.'],
    ['Target', 'A named output in profiles.yml (dev, prod, ci). Selected with --target.'],
    ['this', 'Jinja variable referring to the current model\'s relation — used in incremental filters.'],
    ['unique_key', 'Config for incremental models specifying which column(s) identify a unique row for MERGE.'],
    ['Warehouse', 'Cloud data warehouse where dbt runs SQL: BigQuery, Snowflake, Redshift, Databricks, DuckDB.'],
  ];
  const rows = terms.map(([t,d]) => `<tr><td><strong>${t}</strong></td><td>${d}</td></tr>`).join('');
  return `<table class="glossary-table"><thead><tr><th>Term</th><th>Definition</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// ── CONTENT DATA STRUCTURE ──────────────────────────────────────────────────

const CONTENT = {
  tracks: [
    {
      id: 'foundations',
      title: 'Foundations',
      badge: 'Track A',
      accentVar: '--accent',
      accentClass: 'accent-r',
      description: 'Start here. Understand what dbt is, why it exists, and build your first model.',
      estimatedMinutes: 46,
      modules: [
        {
          id: 'foundations-etl-vs-elt',
          title: 'ETL vs ELT',
          titleHtml: 'ETL <span class="accent-r">vs</span> ELT',
          subtitle: 'Same letters, different order — completely different architecture',
          estimatedMinutes: 8,
          keywords: 'etl elt transform load extract warehouse bigquery spark fivetran airbyte',
          render: renderEtlVsElt,
        },
        {
          id: 'foundations-what-is-dbt',
          title: 'What is dbt?',
          titleHtml: 'What is <span class="accent-r">dbt</span>?',
          subtitle: 'The T in ELT — and why that matters',
          estimatedMinutes: 7,
          keywords: 'dbt data build tool adapter core cloud models compile select view table',
          render: renderWhatIsDbt,
        },
        {
          id: 'foundations-stack',
          title: 'dbt in the Modern Data Stack',
          titleHtml: 'dbt in the <span class="accent-r">Modern Data Stack</span>',
          subtitle: 'Where dbt fits in the ingestion → transform → serve pipeline',
          estimatedMinutes: 6,
          keywords: 'modern data stack fivetran airbyte looker tableau metabase analytics engineer',
          render: renderStack,
        },
        {
          id: 'foundations-structure',
          title: 'Project Structure & the 3-Layer Model',
          titleHtml: 'Project Structure &amp; the <span class="accent-r">3-Layer Model</span>',
          subtitle: 'staging → intermediate → marts: why this structure exists',
          estimatedMinutes: 10,
          keywords: 'staging intermediate marts fct dim ref project structure dbt_project.yml layers',
          render: renderStructure,
        },
        {
          id: 'foundations-git',
          title: 'Git for dbt Engineers',
          titleHtml: 'Git for <span class="accent-r">dbt Engineers</span>',
          subtitle: 'Branching strategy, profiles.yml secrets, and the feature branch workflow',
          estimatedMinutes: 8,
          keywords: 'git github branch pull request CI merge profiles credentials secrets dev prod',
          render: renderGit,
        },
        {
          id: 'foundations-first-model',
          title: 'Your First dbt Model',
          titleHtml: 'Your First <span class="accent-r">dbt Model</span>',
          subtitle: 'Install → init → run → test in 15 minutes',
          estimatedMinutes: 7,
          keywords: 'install init run test debug dbt run dbt test first model duckdb pip setup',
          render: renderFirstModel,
        },
      ],
    },
    {
      id: 'core',
      title: 'Core Skills',
      badge: 'Track B',
      accentVar: '--accent2',
      accentClass: 'accent-g',
      description: 'Build production-quality models: sources, tests, docs, macros, and the full pipeline.',
      estimatedMinutes: 56,
      modules: [
        {
          id: 'core-sources',
          title: 'Sources, ref(), and the DAG',
          titleHtml: 'Sources, <code>ref()</code>, and the <span class="accent-g">DAG</span>',
          subtitle: 'Declare your data, build the dependency graph, and select with precision',
          estimatedMinutes: 8,
          keywords: 'source ref dag dependency graph lineage select node freshness schema yml',
          render: renderSources,
        },
        {
          id: 'core-materialization',
          title: 'Materialization Deep-Dive',
          titleHtml: 'Materialization <span class="accent-g">Deep-Dive</span>',
          subtitle: 'view vs table vs incremental vs ephemeral — when to use each',
          estimatedMinutes: 9,
          keywords: 'materialization view table incremental ephemeral is_incremental unique_key merge append',
          render: renderMaterialization,
        },
        {
          id: 'core-testing',
          title: 'Testing Your Data',
          titleHtml: 'Testing Your <span class="accent-g">Data</span>',
          subtitle: 'Generic tests, singular tests, severity levels, and dbt-utils',
          estimatedMinutes: 8,
          keywords: 'test unique not_null accepted_values relationships singular generic dbt_utils severity',
          render: renderTesting,
        },
        {
          id: 'core-docs',
          title: 'Documentation & Data Contracts',
          titleHtml: 'Documentation &amp; <span class="accent-g">Data Contracts</span>',
          subtitle: 'Column docs, doc blocks, contracts, and model versioning',
          estimatedMinutes: 8,
          keywords: 'docs documentation contract versioning column description generate serve lineage catalog',
          render: renderDocs,
        },
        {
          id: 'core-macros',
          title: 'Macros & Jinja Templating',
          titleHtml: 'Macros &amp; <span class="accent-g">Jinja</span> Templating',
          subtitle: 'Write reusable SQL functions, control flow, and leverage packages',
          estimatedMinutes: 9,
          keywords: 'macro jinja template for loop if set ref filter dbt_utils packages cents_to_dollars',
          render: renderMacros,
        },
        {
          id: 'core-seeds',
          title: 'Seeds & Static Data',
          titleHtml: 'Seeds &amp; <span class="accent-g">Static Data</span>',
          subtitle: 'Load CSV lookup tables into your warehouse with dbt seed',
          estimatedMinutes: 6,
          keywords: 'seed csv static lookup country codes dbt seed column_types version control',
          render: renderSeeds,
        },
        {
          id: 'core-build-pipeline',
          title: 'The Full Build Pipeline',
          titleHtml: 'The Full <span class="accent-g">Build Pipeline</span>',
          subtitle: 'dbt build, node selection, tags, and production run patterns',
          estimatedMinutes: 8,
          keywords: 'build pipeline dbt build select tag state modified defer node selection artifacts manifest',
          render: renderBuildPipeline,
        },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      badge: 'Track C',
      accentVar: '--accent3',
      accentClass: 'accent-b',
      description: 'Production pipelines, CI/CD, performance, snapshots, and dbt at scale.',
      estimatedMinutes: 64,
      modules: [
        {
          id: 'advanced-incremental',
          title: 'Incremental Models In Depth',
          titleHtml: 'Incremental Models <span class="accent-b">In Depth</span>',
          subtitle: 'Strategies, lookback windows, partitioning, and full-refresh patterns',
          estimatedMinutes: 8,
          keywords: 'incremental merge append delete insert unique_key is_incremental lookback partition full refresh',
          render: renderIncremental,
        },
        {
          id: 'advanced-snapshots',
          title: 'Snapshots & SCDs',
          titleHtml: 'Snapshots &amp; <span class="accent-b">SCDs</span>',
          subtitle: 'Track historical changes with SCD Type 2 automatically',
          estimatedMinutes: 7,
          keywords: 'snapshot scd type2 slowly changing dimension valid_from valid_to history timestamp check strategy',
          render: renderSnapshots,
        },
        {
          id: 'advanced-packages',
          title: 'Advanced Macros & Packages',
          titleHtml: 'Advanced Macros &amp; <span class="accent-b">Packages</span>',
          subtitle: 'dbt_utils, audit_helper, custom generic macros, and package patterns',
          estimatedMinutes: 8,
          keywords: 'packages dbt_utils audit_helper surrogate key date spine generate_schema_name macro advanced',
          render: renderPackages,
        },
        {
          id: 'advanced-testing',
          title: 'Advanced Testing Patterns',
          titleHtml: 'Advanced <span class="accent-b">Testing</span> Patterns',
          subtitle: 'Custom generic tests, store_failures, thresholds, and Elementary',
          estimatedMinutes: 8,
          keywords: 'custom generic test store_failures severity threshold elementary observability data quality',
          render: renderAdvancedTesting,
        },
        {
          id: 'advanced-performance',
          title: 'Performance & Warehouse Optimization',
          titleHtml: 'Performance &amp; <span class="accent-b">Warehouse Optimization</span>',
          subtitle: 'Partitioning, clustering, profiling slow models, and warehouse-specific configs',
          estimatedMinutes: 8,
          keywords: 'performance partition cluster sort dist bigquery snowflake redshift optimize query slow',
          render: renderPerformance,
        },
        {
          id: 'advanced-cicd',
          title: 'CI/CD with dbt',
          titleHtml: 'CI/CD with <span class="accent-b">dbt</span>',
          subtitle: 'Slim CI, GitHub Actions, state comparison, and production deployment',
          estimatedMinutes: 9,
          keywords: 'cicd ci cd github actions slim state modified defer manifest production deploy pipeline',
          render: renderCICD,
        },
        {
          id: 'advanced-cloud',
          title: 'dbt Cloud & Orchestration',
          titleHtml: 'dbt Cloud &amp; <span class="accent-b">Orchestration</span>',
          subtitle: 'dbt Cloud jobs, Airflow/Dagster integration, and environment separation',
          estimatedMinutes: 8,
          keywords: 'dbt cloud airflow dagster orchestration schedule job environment trigger webhook',
          render: renderCloud,
        },
        {
          id: 'advanced-production',
          title: 'Production Patterns',
          titleHtml: 'Production <span class="accent-b">Patterns</span>',
          subtitle: 'Schema naming, alerting, governance, blue/green deployments',
          estimatedMinutes: 8,
          keywords: 'production schema naming alert governance contract blue green deployment generate_schema_name',
          render: renderProduction,
        },
      ],
    },
  ],
  reference: {
    sections: [
      {
        id: 'reference-cli',
        title: 'CLI Cheat Sheet',
        icon: '⌨️',
        desc: 'Every dbt command with flags and node selection syntax',
        keywords: 'cli command run test build seed snapshot deps debug compile ls docs serve',
        render: renderCliRef,
      },
      {
        id: 'reference-yaml',
        title: 'YAML Reference',
        icon: '📄',
        desc: 'dbt_project.yml, schema.yml, sources.yml, packages.yml field reference',
        keywords: 'yaml dbt_project schema sources packages config materialized tags version',
        render: renderYamlRef,
      },
      {
        id: 'reference-jinja',
        title: 'Jinja Quick Reference',
        icon: '🔧',
        desc: 'Jinja syntax, context variables, filters, and dbt-specific functions',
        keywords: 'jinja template macro ref source config target this env_var filter loop if set',
        render: renderJinjaRef,
      },
      {
        id: 'reference-glossary',
        title: 'Glossary',
        icon: '📖',
        desc: '~45 dbt and data engineering terms defined',
        keywords: 'glossary terms definitions dag materialization scd incremental snapshot warehouse mart',
        render: renderGlossary,
      },
    ],
  },
};
