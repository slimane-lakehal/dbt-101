{{ config(materialized='table') }}

with customers as (
    select * from {{ ref('stg_customers') }}
),

orders as (
    select * from {{ ref('fct_orders') }}
),

customer_orders as (
    select
        customer_id,
        count(*)                                as total_orders,
        sum(net_revenue_usd)                    as lifetime_value_usd,
        avg(net_revenue_usd)                    as avg_order_value_usd,
        min(ordered_at)                         as first_order_at,
        max(ordered_at)                         as most_recent_order_at,
        timestamp_diff(
            current_timestamp(),
            max(ordered_at),
            day
        )                                       as days_since_last_order
    from orders
    where not is_cancelled
    group by 1
),

final as (
    select
        c.customer_id,
        c.email,
        c.full_name,
        c.phone,
        c.customer_since,
        c.is_email_verified,
        c.customer_tags,

        coalesce(o.total_orders, 0)         as total_orders,
        coalesce(o.lifetime_value_usd, 0)   as lifetime_value_usd,
        coalesce(o.avg_order_value_usd, 0)  as avg_order_value_usd,
        o.first_order_at,
        o.most_recent_order_at,
        o.days_since_last_order,

        case
            when o.total_orders is null       then 'prospect'
            when o.total_orders = 1           then 'one_time'
            when o.lifetime_value_usd >= 1000 then 'vip'
            else 'repeat'
        end                                 as customer_segment

    from customers c
    left join customer_orders o using (customer_id)
)

select * from final
