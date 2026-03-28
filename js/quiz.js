'use strict';

// ── QUIZ DATA ─────────────────────────────────────────────────────────────
// Each module has 3–5 multiple-choice questions.
// correct: index (0-based) into options array.

const QUIZZES = {

  'foundations-etl-vs-elt': [
    { question: 'In traditional ETL, where does the transformation step happen?',
      options: ['Inside the data warehouse', 'In an external tool before loading (e.g. Spark, scripts)', 'In the BI dashboard', 'In the source database'],
      correct: 1,
      explanation: 'ETL transforms data in a dedicated engine (Spark, custom scripts) *before* landing it in the warehouse. This is the key difference from ELT.' },
    { question: 'What technological shift made ELT viable at scale?',
      options: ['The invention of Hadoop', 'Cloud data warehouses (BigQuery, Snowflake) with elastic compute', 'The rise of Python in data engineering', 'Faster network speeds'],
      correct: 1,
      explanation: 'Cloud warehouses provide near-unlimited, on-demand compute, so you can run heavy SQL transformations *inside* the warehouse cheaply. That\'s ELT.' },
    { question: 'Which of these is a key advantage of ELT over ETL?',
      options: ['Raw data is discarded after loading', 'Transformation requires no SQL knowledge', 'Raw data is always preserved and re-transformable', 'ELT needs no compute'],
      correct: 2,
      explanation: 'In ELT the raw data lands first, untouched. You can re-run transformations anytime. In ETL, if the transform logic was wrong, the raw data may be gone.' },
    { question: 'Completing the sentence: "The T in ELT is where _____ lives."',
      options: ['Fivetran', 'Looker Studio', 'dbt', 'Airflow'],
      correct: 2,
      explanation: 'dbt exclusively handles the Transform step — it runs SQL inside your warehouse to reshape raw data into analytics-ready models.' }
  ],

  'foundations-what-is-dbt': [
    { question: 'What does dbt stand for?',
      options: ['Data Build Tool', 'Database Batch Transform', 'Data Bridge Technology', 'Dimensional Build Tables'],
      correct: 0,
      explanation: 'dbt = data build tool. It builds data models (SQL SELECT statements) inside your warehouse.' },
    { question: 'What file format are all dbt models written in?',
      options: ['.py files', '.json files', '.sql files', '.yaml files'],
      correct: 2,
      explanation: 'Every dbt model is a plain .sql file containing a single SELECT statement. No new language to learn.' },
    { question: 'What does the {{ ref(\'model_name\') }} macro do?',
      options: ['Runs the referenced model immediately', 'Resolves the table path AND registers a DAG dependency', 'Creates a new table in the warehouse', 'Imports a Python function'],
      correct: 1,
      explanation: 'ref() does two things: it resolves the correct schema-qualified table name, AND tells dbt that the current model depends on the referenced one — building the DAG automatically.' },
    { question: 'Which of these does dbt NOT handle?',
      options: ['Running SQL transformations', 'Generating documentation', 'Data quality tests', 'Extracting data from source systems'],
      correct: 3,
      explanation: 'dbt only handles the T in ELT. Extraction and loading (EL) is handled by tools like Fivetran, Airbyte, or custom scripts.' }
  ],

  'foundations-stack': [
    { question: 'In the modern data stack, which layer does dbt occupy?',
      options: ['Ingestion (Extract + Load)', 'Storage / data warehouse', 'Transformation (inside the warehouse)', 'Visualization / BI'],
      correct: 2,
      explanation: 'dbt sits in the transformation layer. It runs SQL inside your warehouse — it doesn\'t move data in or display it.' },
    { question: 'Which tools are responsible for the EL (Extract + Load) part of ELT?',
      options: ['dbt + Jinja', 'Fivetran, Airbyte, or custom scripts', 'Looker Studio + Power BI', 'BigQuery + Snowflake'],
      correct: 1,
      explanation: 'Fivetran, Airbyte, and similar tools handle moving data from source systems into the warehouse. dbt never touches data ingestion.' },
    { question: 'Which statement about dbt\'s scope is correct?',
      options: ['dbt can schedule its own jobs without external tools', 'dbt stores data in its own dbt Cloud warehouse', 'dbt requires Python models only — no SQL', 'dbt does not handle scheduling, storage, or visualization'],
      correct: 3,
      explanation: 'dbt owns: transformations, tests, docs, and lineage. It does NOT own: scheduling (needs Airflow/dbt Cloud), storage (warehouse handles it), or visualization (BI tools).' }
  ],

  'foundations-structure': [
    { question: 'What is the purpose of the staging layer?',
      options: ['Store final BI-ready tables', 'One model per source table: rename, cast, clean — nothing more', 'Run complex business logic joins', 'Store incremental event data'],
      correct: 1,
      explanation: 'Staging is a 1:1 map of raw source tables. You only rename columns, fix types, and do light cleaning. No joins, no business logic.' },
    { question: 'Where should your profiles.yml (connection credentials) live?',
      options: ['In the dbt project repo, committed to Git', 'In the models/ folder', 'In ~/.dbt/ — never in the repo', 'In packages.yml'],
      correct: 2,
      explanation: 'profiles.yml contains credentials. It lives in ~/.dbt/ on your machine and should NEVER be committed to Git. Use profiles.yml.example as a template in the repo.' },
    { question: 'Which naming convention is used in the marts layer?',
      options: ['raw_* for raw tables, clean_* for processed', 'stg_* for all models', 'fct_* for facts, dim_* for dimensions', 'mod_* for models'],
      correct: 2,
      explanation: 'Marts use the classic data warehouse naming: fct_* for fact tables (events, transactions), dim_* for dimension tables (customers, products).' },
    { question: 'What is the intermediate layer used for?',
      options: ['Storing credentials between runs', 'Long-term data storage', 'Complex joins and business logic not yet ready for BI', 'Defining source freshness'],
      correct: 2,
      explanation: 'Intermediate models hold the "messy" logic: complex joins, business rule transformations. They\'re not exposed to BI tools directly.' }
  ],

  'foundations-git': [
    { question: 'What is a Git commit?',
      options: ['A message sent to your team', 'A saved snapshot of your code at a specific point in time', 'A branch pushed to GitHub', 'A dbt model run'],
      correct: 1,
      explanation: 'A commit is like a save point. It records exactly what your files looked like at that moment, with a message describing the change.' },
    { question: 'What does `git push` do?',
      options: ['Saves changes locally', 'Creates a new branch', 'Sends your committed changes to the remote repository (e.g. GitHub)', 'Merges two branches'],
      correct: 2,
      explanation: 'git push sends your local commits to the remote repo. Others (and CI/CD) can then access your changes.' },
    { question: 'In a typical dbt team workflow, what is a Pull Request (PR) used for?',
      options: ['Pulling data from source systems', 'Requesting a colleague to review your code changes before merging', 'Downloading dbt packages', 'Scheduling dbt runs'],
      correct: 1,
      explanation: 'A PR is a request to merge a feature branch into the main branch. It triggers code review and CI tests before changes land in production.' },
    { question: 'Why is Git especially valuable for dbt projects?',
      options: ['It makes SQL run faster', 'It provides full history of every transformation change: who, when, and why', 'It automatically tests your SQL', 'It replaces profiles.yml'],
      correct: 1,
      explanation: 'dbt projects are just folders of .sql and .yml files. Git version-controls all of them, giving you a complete audit trail of your data transformation changes.' }
  ],

  'foundations-first-model': [
    { question: 'What does `dbt debug` check?',
      options: ['Whether your SQL has syntax errors', 'Your connection to the warehouse and profile configuration', 'The quality of your source data', 'Whether packages are installed'],
      correct: 1,
      explanation: 'dbt debug verifies: your profiles.yml is valid, the warehouse connection works, and dbt can authenticate. Run it first when setting up a new project.' },
    { question: 'How do you run a single model instead of the whole project?',
      options: ['dbt run --model stg_orders', 'dbt run --select stg_orders', 'dbt run -f stg_orders', 'dbt run stg_orders only'],
      correct: 1,
      explanation: '--select (or -s) is the correct flag. You can select by model name, tag, path, or use graph operators like + for upstream/downstream.' },
    { question: 'What does dbt create in the warehouse when you run a model materialized as \'view\'?',
      options: ['A physical table with data stored', 'A virtual view (no data stored, SQL runs at query time)', 'A snapshot table', 'A seed CSV file'],
      correct: 1,
      explanation: 'A view is virtual — dbt runs CREATE OR REPLACE VIEW and your SELECT becomes the view definition. No data is physically stored.' },
    { question: 'Which command runs models AND tests together in the correct order?',
      options: ['dbt run && dbt test', 'dbt build', 'dbt execute', 'dbt validate'],
      correct: 1,
      explanation: 'dbt build is the recommended command for CI/CD. It runs models, seeds, snapshots, and tests in DAG order — stopping if any test fails.' }
  ],

  'core-sources': [
    { question: 'When should you use source() vs ref()?',
      options: ['source() for dbt models, ref() for raw tables', 'source() for raw tables loaded externally, ref() for dbt-owned models', 'They are interchangeable', 'source() is only for BigQuery'],
      correct: 1,
      explanation: 'Simple rule: if dbt didn\'t create it, use source(). If dbt created it (a .sql model), use ref(). This keeps the DAG accurate.' },
    { question: 'Where do you declare your sources?',
      options: ['In dbt_project.yml', 'In a _sources.yml file in the models directory', 'In profiles.yml', 'Directly in each staging model'],
      correct: 1,
      explanation: 'Sources are declared in .yml files (typically named _sources.yml) inside your models directory. One sources block can cover multiple tables.' },
    { question: 'What does `dbt source freshness` check?',
      options: ['Whether your source SQL is valid', 'Whether the raw data was loaded within the configured time thresholds', 'Whether source tables have duplicates', 'Whether source schemas match your YML'],
      correct: 1,
      explanation: 'Freshness reads the loaded_at_field (e.g. _fivetran_synced) and compares it to warn_after / error_after thresholds. Stale data triggers warnings or errors.' },
    { question: 'What does the DAG (Directed Acyclic Graph) represent in dbt?',
      options: ['The order of Git commits', 'The dependency graph between all models, sources, and tests', 'The schema of your warehouse', 'The order of dbt package installation'],
      correct: 1,
      explanation: 'Every ref() and source() call creates an edge in the DAG. dbt uses this graph to determine execution order and enables node selection with graph operators.' }
  ],

  'core-materialization': [
    { question: 'Which materialization stores no data in the warehouse?',
      options: ['table', 'incremental', 'ephemeral', 'view'],
      correct: 2,
      explanation: 'Ephemeral models are never materialized. They\'re compiled as CTEs and inlined into downstream models. Great for intermediate logic with no storage cost.' },
    { question: 'Which materialization is best for a 500M-row event table that grows daily?',
      options: ['view', 'table', 'incremental', 'ephemeral'],
      correct: 2,
      explanation: 'Incremental processes only new or updated rows. Rebuilding 500M rows as a table every run would be prohibitively slow and expensive.' },
    { question: 'How do you set a default materialization for all models in the staging/ folder?',
      options: ['Add {{ config(materialized=\'view\') }} to every file', 'Set it in dbt_project.yml under models > your_project > staging', 'Set it in profiles.yml', 'It cannot be set as a default'],
      correct: 1,
      explanation: 'dbt_project.yml lets you set +materialized at the folder level. All models in that folder inherit it unless overridden with a config block.' },
    { question: 'What is the key difference between \'table\' and \'incremental\' materialization?',
      options: ['Table creates a view, incremental creates a table', 'Table does a full rebuild every run; incremental only processes new/changed rows', 'Incremental is faster at query time', 'Table supports partitioning; incremental does not'],
      correct: 1,
      explanation: 'Table = DROP + CREATE every run (full rebuild). Incremental = INSERT/MERGE only new rows. For large datasets, incremental is dramatically faster and cheaper.' }
  ],

  'core-testing': [
    { question: 'What does a *passing* dbt test return?',
      options: ['A table with all rows', 'TRUE for every row', 'Zero rows (empty result set)', 'A success message string'],
      correct: 2,
      explanation: 'dbt tests are SQL queries designed to return *violations*. Zero rows = no violations = test passes. Any returned rows cause a failure.' },
    { question: 'Which generic test checks referential integrity (foreign key constraints)?',
      options: ['not_null', 'unique', 'accepted_values', 'relationships'],
      correct: 3,
      explanation: 'The relationships test verifies every value in a column exists in the referenced model\'s field — equivalent to a foreign key check.' },
    { question: 'Where are generic tests (unique, not_null, etc.) declared?',
      options: ['In .sql files in the tests/ folder', 'In schema .yml files alongside model definitions', 'In dbt_project.yml', 'In packages.yml'],
      correct: 1,
      explanation: 'Generic tests are declared in schema YAML files (e.g. _stg_orders.yml) under the columns: > tests: key for each column.' },
    { question: 'What is a singular test?',
      options: ['A test that runs only once per project', 'A custom SQL file in tests/ that returns rows when data violates an assertion', 'A test with a single assertion per column', 'A test from the dbt_utils package'],
      correct: 1,
      explanation: 'Singular tests are .sql files in your tests/ folder. They return violations — e.g. orders with negative revenue. Zero rows = pass.' }
  ],

  'core-docs': [
    { question: 'Which command generates the dbt documentation site?',
      options: ['dbt serve', 'dbt docs generate', 'dbt compile --docs', 'dbt build --docs'],
      correct: 1,
      explanation: 'dbt docs generate reads your schema YML files and model SQL, then builds a static documentation site in the target/docs/ folder.' },
    { question: 'What are doc blocks ({% docs %} ... {% enddocs %}) used for?',
      options: ['Writing SQL comments that dbt strips at runtime', 'Reusable description strings referenced across multiple schema YML files', 'Defining Jinja macros', 'Marking models as deprecated'],
      correct: 1,
      explanation: 'Doc blocks let you write a description once in a .md file and reference it with {{ doc(\'name\') }} from any schema YML. Perfect for shared column descriptions.' },
    { question: 'What does `dbt docs serve` do?',
      options: ['Deploys your docs to a public URL', 'Opens the generated docs site locally on a web server (default port 8080)', 'Sends docs to dbt Cloud', 'Validates your schema YML files'],
      correct: 1,
      explanation: 'dbt docs serve starts a local web server so you can browse the docs in your browser. It does not publish them anywhere publicly.' },
    { question: 'What visual feature is included in the dbt docs site that is especially useful for large projects?',
      options: ['An interactive SQL editor', 'A lineage DAG showing how all models connect from source to mart', 'A real-time data preview', 'A test coverage heatmap'],
      correct: 1,
      explanation: 'The docs site includes an interactive DAG (lineage graph). You can click any model to see exactly what it depends on and what depends on it.' }
  ],

  'core-macros': [
    { question: 'What is the purpose of {{ }} (double curly braces) in dbt Jinja?',
      options: ['Define a block of code', 'Write a comment', 'Output an expression — like calling a macro or variable', 'Import a package'],
      correct: 2,
      explanation: '{{ }} is the Jinja *output* tag. It evaluates the expression inside and inserts the result into the SQL. Used for ref(), source(), config(), custom macros, etc.' },
    { question: 'What is the purpose of {% %} (curly-percent braces) in Jinja?',
      options: ['Output a value to SQL', 'Write a comment', 'Control flow: if/else, for loops, set variables, macro definitions', 'Call a SQL function'],
      correct: 2,
      explanation: '{% %} is the Jinja *statement* tag. It controls logic flow: {% if %}, {% for %}, {% set %}, {% macro %}, {% endmacro %} etc. No output is produced directly.' },
    { question: 'How do you call a macro named `cents_to_dollars` on a column `amount_cents`?',
      options: ['cents_to_dollars(amount_cents)', '{{ run_macro(\'cents_to_dollars\', \'amount_cents\') }}', '{{ cents_to_dollars(\'amount_cents\') }}', '{% macro cents_to_dollars(amount_cents) %}'],
      correct: 2,
      explanation: 'Macros are called using the {{ }} output tag. The macro name is called like a function: {{ cents_to_dollars(\'amount_cents\') }} or {{ cents_to_dollars(column_name) }}.' },
    { question: 'What does the {{ config() }} block at the top of a model do?',
      options: ['Imports configuration from dbt_project.yml', 'Sets model-level configuration that overrides dbt_project.yml defaults', 'Defines the model\'s column schema', 'Configures the database connection'],
      correct: 1,
      explanation: '{{ config() }} sets per-model configuration: materialization, tags, partition_by, cluster_by, etc. It overrides folder-level defaults from dbt_project.yml.' }
  ],

  'core-seeds': [
    { question: 'What are seeds in dbt?',
      options: ['Random data generators for testing', 'CSV files in the seeds/ folder that dbt loads into your warehouse as tables', 'Configuration files for source freshness', 'Starter SQL templates'],
      correct: 1,
      explanation: 'Seeds are static CSV files. Running `dbt seed` loads them as tables into your warehouse. Great for small reference data like country codes or category mappings.' },
    { question: 'How do you reference a seed called `country_codes` in another model?',
      options: ['{{ source(\'seeds\', \'country_codes\') }}', '{{ seed(\'country_codes\') }}', '{{ ref(\'country_codes\') }}', 'SELECT * FROM seeds.country_codes'],
      correct: 2,
      explanation: 'Seeds are referenced exactly like models — using {{ ref(\'seed_name\') }}. This registers them in the DAG so downstream models rebuild when the seed changes.' },
    { question: 'Which command loads seed CSV files into the warehouse?',
      options: ['dbt run --seeds', 'dbt load', 'dbt seed', 'dbt build --type=seed'],
      correct: 2,
      explanation: '`dbt seed` reads all CSV files in your seeds/ directory and creates or replaces corresponding tables in the warehouse.' },
    { question: 'When should you NOT use seeds?',
      options: ['For country code lookup tables', 'For large datasets that change frequently (use a source + staging model instead)', 'For test fixture data', 'For currency mapping tables'],
      correct: 1,
      explanation: 'Seeds are for small, static data. For large tables or data that changes frequently, load it as a proper source via your ingestion tool and model it in dbt.' }
  ],

  'core-build-pipeline': [
    { question: 'What does `dbt build` do compared to `dbt run`?',
      options: ['dbt build only builds staging models', 'dbt build runs models, tests, seeds, and snapshots together in DAG order', 'dbt build is faster than dbt run', 'dbt build skips tests'],
      correct: 1,
      explanation: 'dbt build is the recommended CI command. It executes everything in the right order: seeds → snapshots → models → tests. If a test fails, downstream models stop.' },
    { question: 'In node selection, what does the `+` after a model name mean? (e.g. stg_orders+)',
      options: ['Run stg_orders with extra threads', 'Run stg_orders AND all models downstream of it', 'Run stg_orders and its direct parent only', 'Run all models alphabetically after stg_orders'],
      correct: 1,
      explanation: 'The trailing + means "and all downstream dependents". `stg_orders+` runs stg_orders plus every model that (directly or indirectly) depends on it.' },
    { question: 'How do you run only models that have a specific tag, e.g. tag:daily?',
      options: ['dbt run --model daily', 'dbt run --select tag:daily', 'dbt run --filter=daily', 'dbt run --tag daily'],
      correct: 1,
      explanation: '--select supports tag: as a selector. Tags are defined in schema YML or dbt_project.yml. `dbt run --select tag:daily` runs all models tagged \'daily\'.' },
    { question: 'What does `--exclude` do in dbt?',
      options: ['Skips tests for selected models', 'Removes models from the selected set — runs everything EXCEPT the excluded nodes', 'Excludes a source from freshness checks', 'Excludes columns from documentation'],
      correct: 1,
      explanation: '--exclude works like a negative --select. `dbt run --exclude tag:slow` runs everything except models tagged \'slow\'.' }
  ],

  'advanced-incremental': [
    { question: 'What does the is_incremental() macro return?',
      options: ['Always true', 'True when the model already exists AND the run is not a full-refresh', 'True only on the first run', 'True when the unique_key has duplicates'],
      correct: 1,
      explanation: 'is_incremental() returns true when: (1) the target table already exists, AND (2) the run is not --full-refresh. Use it to filter to only new/changed rows.' },
    { question: 'Which incremental strategy performs an UPSERT (update existing + insert new rows)?',
      options: ['append', 'delete+insert', 'merge', 'insert_overwrite'],
      correct: 2,
      explanation: 'The merge strategy issues a MERGE SQL statement. It requires unique_key to identify which rows to update vs insert. Supported on BigQuery, Snowflake, Databricks.' },
    { question: 'When would you run `dbt run --full-refresh` on an incremental model?',
      options: ['Every day in production', 'When you need to rebuild the entire table from scratch (schema change, logic fix, data backfill)', 'When adding a new column to the source', 'To preview incremental SQL without running it'],
      correct: 1,
      explanation: '--full-refresh ignores is_incremental() and rebuilds the table completely. Use it after schema changes, major logic fixes, or when you suspect data drift.' },
    { question: 'What is a "lookback window" in incremental models?',
      options: ['The retention period for your data', 'A buffer period included in the WHERE filter to catch late-arriving records', 'The time dbt waits before retrying a failed run', 'The window function frame'],
      correct: 1,
      explanation: 'Late data (records that arrive after the event timestamp) can be missed by a strict incremental filter. A lookback window (e.g. WHERE event_at >= max_loaded_at - interval 3 day) catches them.' }
  ],

  'advanced-snapshots': [
    { question: 'What type of Slowly Changing Dimension (SCD) does dbt implement natively?',
      options: ['SCD Type 1 (overwrite)', 'SCD Type 2 (track full history with validity dates)', 'SCD Type 3 (add previous value column)', 'SCD Type 6 (hybrid)'],
      correct: 1,
      explanation: 'dbt snapshots implement SCD Type 2: each change creates a new row with dbt_valid_from and dbt_valid_to dates, preserving full history.' },
    { question: 'Which column marks the *currently active* record in a snapshot table?',
      options: ['dbt_is_current = true', 'dbt_valid_to IS NULL', 'dbt_scd_type = 2', 'dbt_active = 1'],
      correct: 1,
      explanation: 'When dbt_valid_to IS NULL, the record is the current version. When a change is detected, dbt sets dbt_valid_to on the old row and inserts a new row with dbt_valid_to = NULL.' },
    { question: 'What does the `timestamp` snapshot strategy require?',
      options: ['A primary key column', 'An updated_at (or similar) timestamp column on the source table', 'A hash of all columns', 'A _fivetran_deleted column'],
      correct: 1,
      explanation: 'The timestamp strategy compares the updated_at field. If it changed, dbt captures a new snapshot row. Faster and more reliable than the check strategy for tables with reliable timestamps.' },
    { question: 'Where do snapshot files live in a dbt project?',
      options: ['In models/snapshots/', 'In the tests/ folder', 'In the snapshots/ root folder', 'In seeds/'],
      correct: 2,
      explanation: 'Snapshots are .sql files in the snapshots/ directory at the project root. They use a snapshot { } block (not a SELECT statement alone).' }
  ],

  'advanced-packages': [
    { question: 'Where do you declare external packages for a dbt project?',
      options: ['dbt_project.yml', 'packages.yml in the project root', 'profiles.yml', 'In a requirements.txt file'],
      correct: 1,
      explanation: 'packages.yml lists all packages. After adding one, run `dbt deps` to install them into dbt_packages/.' },
    { question: 'What does `dbt deps` do?',
      options: ['Shows all model dependencies', 'Downloads and installs packages listed in packages.yml', 'Checks for circular dependencies', 'Updates dbt to the latest version'],
      correct: 1,
      explanation: '`dbt deps` reads packages.yml and downloads the specified versions into the dbt_packages/ folder (which should be gitignored).' },
    { question: 'What does the `codegen` package help with?',
      options: ['Generating synthetic test data', 'Auto-generating source YAML and base staging model boilerplate from your warehouse schema', 'Creating BI dashboard code', 'Generating CI/CD pipeline configs'],
      correct: 1,
      explanation: 'codegen introspects your warehouse and generates the YAML and SQL you\'d otherwise write by hand. Great for quickly scaffolding new staging models from existing tables.' },
    { question: 'What does dbt_utils.surrogate_key() do?',
      options: ['Generates a random UUID', 'Creates a consistent hash key from multiple columns to serve as a surrogate primary key', 'Finds the surrogate key in an existing table', 'Replaces NULL values with surrogate keys'],
      correct: 1,
      explanation: 'surrogate_key() hashes a list of columns using MD5 (or similar) to create a deterministic unique key. Essential when source tables lack a single natural primary key.' }
  ],

  'advanced-testing': [
    { question: 'What does `config(severity=\'warn\')` do on a test?',
      options: ['Fails the build and sends a warning email', 'Logs the failure as a warning but does NOT stop the build', 'Makes the test optional', 'Reduces the test\'s priority in the DAG'],
      correct: 1,
      explanation: 'With severity: warn, dbt reports the failure but continues building. Useful for tests on imperfect legacy data where you want visibility without blocking CI.' },
    { question: 'What does `store_failures: true` on a test do?',
      options: ['Saves failed tests to dbt Cloud', 'Creates a table containing all the failing rows so you can query them for debugging', 'Stores the test SQL in the target/ folder', 'Sends failures to a Slack webhook'],
      correct: 1,
      explanation: 'With store_failures: true, dbt creates a table (in a dbt_test__audit schema by default) containing the exact rows that failed. Invaluable for debugging data quality issues.' },
    { question: 'How do you write a custom generic test (reusable across multiple models)?',
      options: ['Put a SQL file in tests/ with parameters', 'Define a macro in macros/ named test_your_test_name that accepts model and column_name', 'Add it to packages.yml', 'Write it in dbt_project.yml'],
      correct: 1,
      explanation: 'Generic tests are macros that follow the naming convention test_<name>(model, column_name, ...). dbt automatically detects them and makes them available in schema YML.' },
    { question: 'What does `dbt_utils.unique_combination_of_columns` test?',
      options: ['That a single column is unique', 'That a combination of multiple columns together forms a unique key (compound PK)', 'That two columns have no correlation', 'That columns are not null together'],
      correct: 1,
      explanation: 'When no single column is unique but the combination should be (e.g. user_id + date), unique_combination_of_columns checks that the multi-column composite key has no duplicates.' }
  ],

  'advanced-performance': [
    { question: 'What does `partition_by` do in a BigQuery dbt model?',
      options: ['Splits the SQL into parallel queries', 'Physically divides table storage by a date/timestamp column so queries scan less data', 'Partitions the dbt run across threads', 'Splits a model into multiple files'],
      correct: 1,
      explanation: 'Partitioning in BigQuery stores data in date-based segments. A query with WHERE ordered_at >= \'2025-01-01\' only scans relevant partitions, drastically reducing cost and latency.' },
    { question: 'What does `cluster_by` in BigQuery optimize?',
      options: ['The order of model execution', 'Queries that filter or aggregate on the clustered columns — BigQuery co-locates matching rows', 'The number of partitions', 'Index creation on the table'],
      correct: 1,
      explanation: 'Clustering physically sorts data within each partition by the specified columns. Filters on clustered columns allow BigQuery to skip irrelevant data blocks.' },
    { question: 'Where can you inspect the compiled SQL that dbt will run against your warehouse?',
      options: ['In the source .sql files directly', 'In the target/compiled/ directory after `dbt compile`', 'In dbt_project.yml', 'In the sidebar of dbt Cloud only'],
      correct: 1,
      explanation: '`dbt compile` renders all Jinja and writes raw SQL to target/compiled/. This lets you inspect exactly what will run — useful for debugging and performance analysis.' },
    { question: 'What does the `+full_refresh: false` setting in dbt_project.yml do?',
      options: ['Prevents dbt from ever running', 'Protects incremental models from accidentally being fully rebuilt with --full-refresh', 'Forces all models to rebuild every run', 'Disables the full-refresh flag globally'],
      correct: 1,
      explanation: 'Setting +full_refresh: false on a folder or model prevents --full-refresh from affecting it. Critical for protecting huge incremental tables in production from accidental rebuilds.' }
  ],

  'advanced-cicd': [
    { question: 'What is "Slim CI" in the context of dbt?',
      options: ['Running dbt on a small warehouse instance', 'Only running models that changed in the current PR plus their downstream dependents', 'A lightweight version of dbt Core', 'Running tests only, no model builds'],
      correct: 1,
      explanation: 'Slim CI uses `--select state:modified+` with `--defer` to run only changed models and their downstream dependents — avoiding a full project rebuild on every PR.' },
    { question: 'What does the `--defer` flag do in CI?',
      options: ['Delays the dbt run by a configured time', 'Resolves unbuilt upstream models from a production manifest instead of rebuilding them', 'Defers tests to run after all models', 'Skips the compilation step'],
      correct: 1,
      explanation: '--defer reads a production manifest (manifest.json) and uses production tables as stand-ins for models not selected in the current run. Your PR can test stg_orders changes without rebuilding dim_customers.' },
    { question: 'What does `state:modified+` select?',
      options: ['Models modified in the last 24 hours', 'Models that changed vs the production manifest, plus all their downstream dependents', 'Only the most recently modified model', 'Models in a \'modified\' tag'],
      correct: 1,
      explanation: 'state:modified compares your current code to the production manifest.json. The + includes all downstream nodes that may be affected by the change.' },
    { question: 'In a CI/CD pipeline for dbt, what is the typical PR check sequence?',
      options: ['dbt docs generate → dbt run → dbt test', 'dbt deps → dbt build --select state:modified+ --defer --state prod-manifest/', 'dbt debug → dbt seed → dbt snapshot', 'dbt compile → dbt serve → dbt push'],
      correct: 1,
      explanation: 'The canonical Slim CI command: install packages, then build only changed models + their dependents using production as the deferred state. This is fast and catches real regressions.' }
  ],

  'advanced-cloud': [
    { question: 'What does dbt Cloud provide that dbt Core does not?',
      options: ['The ability to write dbt models', 'A web IDE, managed scheduler, CI integration, metadata API, and team collaboration features', 'Support for BigQuery and Snowflake', 'The dbt CLI'],
      correct: 1,
      explanation: 'dbt Core is the open-source engine. dbt Cloud wraps it with a web IDE, job scheduler, CI/CD integration, a metadata API, and team management — all hosted.' },
    { question: 'When using an external orchestrator like Airflow with dbt, what is the most common approach?',
      options: ['Import dbt as a Python library', 'Use the BashOperator to run dbt CLI commands, or the dbt Cloud operator to trigger Cloud jobs', 'Use dbt\'s built-in Airflow plugin', 'Write dbt models as Airflow DAGs'],
      correct: 1,
      explanation: 'Most teams either run `dbt run` via BashOperator/PythonOperator in Airflow, or use the DbtCloudRunJobOperator to trigger dbt Cloud jobs from Airflow.' },
    { question: 'What is the dbt Semantic Layer?',
      options: ['A layer in the data stack between warehouse and BI', 'A dbt feature for defining metrics centrally so BI tools query consistent, pre-defined business logic', 'A visualization tool built into dbt', 'The documentation generation system'],
      correct: 1,
      explanation: 'The dbt Semantic Layer (built on MetricFlow) lets you define metrics like "revenue" once in dbt. BI tools can query these metrics via a consistent API, preventing metric inconsistency.' }
  ],

  'advanced-production': [
    { question: 'What does the `generate_schema_name` macro control?',
      options: ['The name of the dbt project', 'How dbt names database schemas for each model or folder', 'The naming convention for model columns', 'The filename of generated documentation'],
      correct: 1,
      explanation: 'generate_schema_name is a macro you override to control schema naming. By default dbt prefixes custom schemas with the target schema (e.g. dbt_dev_slim_staging). Overriding it gives you full control.' },
    { question: 'What does `env_var(\'MY_VAR\')` do in dbt?',
      options: ['Sets an environment variable on the warehouse', 'Reads a value from an OS environment variable — useful for secrets and environment-specific config', 'Lists all environment variables', 'Creates a dbt variable from YAML'],
      correct: 1,
      explanation: 'env_var() reads from the environment (set by your CI/CD tool or shell). Use it for credentials, environment names, or any value that differs between dev/prod.' },
    { question: 'What is a pre-hook in dbt?',
      options: ['A test that runs before the model build', 'A SQL statement that runs before a model is materialized', 'A Jinja block at the top of a model file', 'A webhook that triggers before a dbt Cloud job'],
      correct: 1,
      explanation: 'Pre-hooks (and post-hooks) are SQL statements configured to run before (or after) a model materializes. Common uses: granting permissions, logging, or setting session parameters.' },
    { question: 'Which dbt feature controls who can SELECT from a model after it\'s built?',
      options: ['access: setting in schema YML', 'The grants config block, which issues GRANT SELECT ON ... TO ...', 'post-hook with a Python script', 'The permissions key in dbt_project.yml'],
      correct: 1,
      explanation: 'The grants config (e.g. grants: {select: [\'reporter\', \'bi_tool\']}) automatically issues GRANT SELECT statements after the model builds. No manual SQL needed.' }
  ]
};

// ── QUIZ ENGINE ───────────────────────────────────────────────────────────

// Per-module quiz state (selected answers, submitted state)
const QUIZ_STATE = {};

function getQuizState(moduleId) {
  if (!QUIZ_STATE[moduleId]) {
    const questions = QUIZZES[moduleId] || [];
    QUIZ_STATE[moduleId] = {
      selected: new Array(questions.length).fill(null),
      submitted: false,
      score: null
    };
  }
  return QUIZ_STATE[moduleId];
}

function renderQuizBlock(moduleId) {
  const questions = QUIZZES[moduleId];
  if (!questions || !questions.length) return '';

  const saved = getState().quizScores[moduleId];
  const qs = getQuizState(moduleId);

  const letters = ['A', 'B', 'C', 'D'];

  const questionsHtml = questions.map((q, qi) => {
    const optionsHtml = q.options.map((opt, oi) => {
      let cls = '';
      if (qs.submitted) {
        if (oi === q.correct) cls = 'correct revealed';
        else if (oi === qs.selected[qi] && oi !== q.correct) cls = 'incorrect revealed';
        else cls = 'revealed';
      } else if (qs.selected[qi] === oi) {
        cls = 'selected';
      }
      return `<div class="quiz-option ${cls}" onclick="selectOption('${moduleId}', ${qi}, ${oi})">
        <span class="quiz-option-letter">${letters[oi]}</span>${opt}
      </div>`;
    }).join('');

    const explanationVisible = qs.submitted ? 'visible' : '';
    return `
      <div class="quiz-question" id="qq-${moduleId}-${qi}">
        <div class="quiz-question-text">${qi + 1}. ${q.question}</div>
        <div class="quiz-options">${optionsHtml}</div>
        <div class="quiz-explanation ${explanationVisible}">${q.explanation}</div>
      </div>`;
  }).join('');

  const scoreHtml = qs.submitted
    ? `<span class="quiz-score ${qs.score === questions.length ? 'perfect' : ''}">
        ${qs.score}/${questions.length} — ${qs.score === questions.length ? '🎉 Perfect score!' : 'Review the explanations above.'}
       </span>`
    : '';

  const savedScore = saved ? `<span style="font-family:var(--mono);font-size:0.7rem;color:var(--muted)">Last score: ${saved.score}/${saved.total}</span>` : '';

  return `
    <div class="quiz-block" id="quiz-${moduleId}">
      <div class="quiz-title">📝 Knowledge Check — ${questions.length} questions</div>
      ${questionsHtml}
      <div class="quiz-actions">
        <button class="quiz-submit-btn" id="quiz-submit-${moduleId}"
                onclick="submitQuiz('${moduleId}')"
                ${qs.submitted ? 'disabled' : ''}>
          ${qs.submitted ? '✓ Submitted' : 'Check answers'}
        </button>
        ${qs.submitted ? `<button class="quiz-retry-btn" onclick="retryQuiz('${moduleId}')">Retry</button>` : ''}
        ${scoreHtml}
        ${savedScore}
      </div>
    </div>`;
}

function selectOption(moduleId, questionIdx, optionIdx) {
  const qs = getQuizState(moduleId);
  if (qs.submitted) return;
  qs.selected[questionIdx] = optionIdx;

  // Update visual state without full re-render
  const qEl = document.getElementById(`qq-${moduleId}-${questionIdx}`);
  if (!qEl) return;
  qEl.querySelectorAll('.quiz-option').forEach((el, i) => {
    el.classList.toggle('selected', i === optionIdx);
  });
}

function submitQuiz(moduleId) {
  const questions = QUIZZES[moduleId];
  if (!questions) return;
  const qs = getQuizState(moduleId);

  const allAnswered = qs.selected.every(s => s !== null);
  if (!allAnswered) {
    // Highlight unanswered by gently pulsing — just alert for simplicity
    alert('Please answer all questions before submitting.');
    return;
  }

  qs.submitted = true;
  qs.score = qs.selected.filter((s, i) => s === questions[i].correct).length;

  // Persist score
  setState(s => ({
    ...s,
    quizScores: {
      ...s.quizScores,
      [moduleId]: { score: qs.score, total: questions.length, completedAt: new Date().toISOString() }
    }
  }));

  // Re-render quiz block in place
  const quizEl = document.getElementById(`quiz-${moduleId}`);
  if (quizEl) quizEl.outerHTML = renderQuizBlock(moduleId);

  // If perfect score, auto-mark module complete
  if (qs.score === questions.length) {
    markComplete(moduleId);
    updateSidebarProgress();
  }
}

function retryQuiz(moduleId) {
  delete QUIZ_STATE[moduleId]; // reset state
  const quizEl = document.getElementById(`quiz-${moduleId}`);
  if (quizEl) quizEl.outerHTML = renderQuizBlock(moduleId);
}
