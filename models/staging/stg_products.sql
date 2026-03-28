{{ config(materialized='view') }}

with source as (
    select * from {{ source('shopify', 'products') }}
),

renamed as (
    select
        -- ids
        id                          as product_id,

        -- details
        title                       as product_name,
        vendor                      as brand,
        product_type,
        status                      as product_status,

        -- pricing
        cast(price as numeric)      as price_usd,

        -- timestamps
        created_at                  as published_at,
        updated_at,

        -- metadata
        _fivetran_synced            as synced_at

    from source
)

select * from renamed
