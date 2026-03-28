{{ config(materialized='view') }}

with source as (
    select * from {{ source('shopify', 'customers') }}
),

renamed as (
    select
        -- ids
        id                                  as customer_id,

        -- contact
        email,
        phone,
        first_name,
        last_name,
        concat(first_name, ' ', last_name)  as full_name,

        -- timestamps
        created_at                          as customer_since,
        updated_at,

        -- flags
        verified_email                      as is_email_verified,

        -- other
        tags                                as customer_tags,

        -- metadata
        _fivetran_synced                    as synced_at

    from source
)

select * from renamed
