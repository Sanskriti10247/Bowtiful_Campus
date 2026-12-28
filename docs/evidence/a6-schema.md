# Assignment 6: Schema evidence

Project: own Supabase development project (region ap-south-1). No keys or passwords appear in this file.

## Tables created (`database/schema.sql`)

| Table | Column | Type | Rules |
| --- | --- | --- | --- |
| category | id | bigint identity | primary key, generated |
| | name | text | not null, unique |
| | image | text | not null (HTTPS URL) |
| | color | text | not null, default `#FFE3EC` (tile colour) |
| | created_at | timestamptz | default `now()` |
| products | id | bigint identity | primary key, generated |
| | name | text | not null, unique per category |
| | image | text | not null |
| | quantity | text | not null (pack size, e.g. "Pack of 6") |
| | price | numeric(10,2) | not null, `CHECK (price >= 0)` |
| | stock | integer | default 0, `CHECK (stock >= 0)` |
| | is_available | boolean | default true |
| | category_id | bigint | not null, FK → category.id, `ON DELETE RESTRICT` |
| | created_at | timestamptz | default `now()` |

Constraints found in `pg_constraint` after running the script:

```
category_name_key:u, category_pkey:p, products_category_id_fkey:f,
products_category_id_name_key:u, products_pkey:p, products_price_check:c, products_stock_check:c
products_category_id_fkey on delete = r (RESTRICT)
```

## Controlled tests (`database/constraint-tests.sql`)

Runs inside `BEGIN … ROLLBACK`, so nothing is kept. Observed output:

| Test | Result |
| --- | --- |
| generated id assigned | PASS |
| negative price rejected | PASS |
| invalid category_id rejected | PASS |
| null category image rejected | PASS |
| referenced category cannot be deleted | PASS |
| RLS enabled on category | PASS |
| RLS enabled on products | PASS |

After the rollback both tables still contained 0 rows.
