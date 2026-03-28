{{ config(materialized='ephemeral') }}

with orders as (
    select * from {{ ref('stg_orders') }}
),

customers as (
    select * from {{ ref('stg_customers') }}
),

enriched as (
    select
        o.order_id,
        o.ordered_at,
        o.revenue_usd,
        o.discount_usd,
        o.payment_status,
        o.fulfillment_status,
        o.currency,
        o.cancelled_at,

        c.customer_id,
        c.email                                         as customer_email,
        c.full_name                                     as customer_name,
        c.customer_since,
        c.is_email_verified,

        -- derived
        coalesce(o.revenue_usd, 0)
            - coalesce(o.discount_usd, 0)               as net_revenue_usd,
        timestamp_diff(o.ordered_at, c.customer_since, day)
                                                        as customer_age_days_at_order

    from orders o
    left join customers c using (customer_id)
)

select * from enriched
