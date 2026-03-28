-- Ad-hoc analysis: top 10 customers by lifetime value.
-- This is NOT a dbt model — it won't be built by `dbt run`.
-- Use `dbt compile` to render the SQL, then copy/paste into BigQuery.

select
    customer_id,
    full_name,
    email,
    lifetime_value_usd,
    total_orders,
    avg_order_value_usd,
    customer_segment,
    first_order_at,
    most_recent_order_at
from {{ ref('dim_customers') }}
where customer_segment != 'prospect'
order by lifetime_value_usd desc
limit 10
