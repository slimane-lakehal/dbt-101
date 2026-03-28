{{ config(materialized='view') }}

with source as (
    select * from {{ source('shopify', 'orders') }}
),

renamed as (
    select
        -- ids
        id                                      as order_id,
        customer_id,

        -- timestamps
        created_at                              as ordered_at,
        updated_at,
        cancelled_at,

        -- amounts
        cast(total_price as numeric)            as revenue_usd,
        cast(total_discounts as numeric)        as discount_usd,
        cast(total_line_items_price as numeric) as subtotal_usd,

        -- status
        financial_status                        as payment_status,
        fulfillment_status,
        cancel_reason,
        currency,

        -- metadata
        _fivetran_synced                        as synced_at

    from source
)

select * from renamed
