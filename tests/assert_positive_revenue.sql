-- Singular test: assert no orders have negative net revenue.
-- dbt expects this query to return 0 rows to pass.

select
    order_id,
    net_revenue_usd
from {{ ref('fct_orders') }}
where net_revenue_usd < 0
