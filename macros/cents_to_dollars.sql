{#
  Utility macro: converts integer cents to decimal dollars.
  Usage: {{ cents_to_dollars('amount_cents') }}
#}
{% macro cents_to_dollars(column_name) -%}
    ({{ column_name }} / 100.0)
{%- endmacro %}
