{#
  Override dbt's default schema naming to avoid prefixing the target schema.
  Default behaviour: dbt creates `target_schema_custom_schema` (e.g. dbt_dev_slim_staging).
  This macro: creates `target_schema_custom_schema` only in prod; in dev it keeps `target_schema`.

  Standard dbt override — safe to keep as-is for most projects.
#}
{% macro generate_schema_name(custom_schema_name, node) -%}
    {%- set default_schema = target.schema -%}
    {%- if custom_schema_name is none -%}
        {{ default_schema }}
    {%- else -%}
        {{ default_schema }}_{{ custom_schema_name | trim }}
    {%- endif -%}
{%- endmacro %}
