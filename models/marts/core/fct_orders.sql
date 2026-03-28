{{
    config(
        materialized='table',
        partition_by={
            "field": "ordered_at",
            "data_type": "timestamp",
            "granularity": "day"
        },
        cluster_by=["customer_id", "payment_status"]
    )
}}

with enriched as (
    select * from {{ ref('int_orders_enriched') }}
)

select
    -- keys
    order_id,
    customer_id,

    -- timestamps
    ordered_at,
    date(ordered_at)                as ordered_date,
    extract(year from ordered_at)   as order_year,
    extract(month from ordered_at)  as order_month,

    -- amounts
    revenue_usd,
    discount_usd,
    net_revenue_usd,
    currency,

    -- status
    payment_status,
    fulfillment_status,
    cancelled_at,
    cancelled_at is not null        as is_cancelled,

    -- customer snapshot at time of order
    customer_name,
    customer_email,
    customer_age_days_at_order

from enriched
