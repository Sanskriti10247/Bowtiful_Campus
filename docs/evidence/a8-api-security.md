# Assignment 8: Data API security evidence

Requests were sent to the development project's Data API with the **publishable key** in the `apikey` header,
the same as the Postman collection in [`postman/`](../../postman). The key and project URL are not reproduced here.

## Keys: what goes where

| Credential | In the app? | Why |
| --- | --- | --- |
| Project URL | Yes | Just the address of the API |
| Publishable key (`sb_publishable_…`) | Yes | Identifies the project; requests run as the **anon** role, so grants and RLS still apply |
| Database password | **No** | Full direct access to Postgres, bypassing the Data API |
| Secret / service_role key | **No** | Bypasses RLS completely; anyone who unpacked the app could edit or delete the whole catalogue |

## Before `permissions.sql`

A fresh project gave both client roles **full** privileges on the new tables:

| role | table | read | insert | update | delete |
| --- | --- | --- | --- | --- | --- |
| anon | category / products | true | true | true | true |
| authenticated | category / products | true | true | true | true |

No policies existed, so with RLS on, a public `GET /rest/v1/category` returned `[]` with HTTP 200 (allowed, but no visible rows).

## After `permissions.sql` (`database/verify-permissions.sql`)

### RLS status

| rowsecurity | tablename |
|---|---|
| True | category |
| True | products |

### Existing policies (check here before adding new ones, to avoid duplicates)

| cmd | policyname | qual | roles | tablename |
|---|---|---|---|---|
| SELECT | Anyone can read categories | true | {anon,authenticated} | category |
| SELECT | Anyone can read available products | (is_available = true) | {anon,authenticated} | products |

### Effective table privileges for the two client roles

| can_delete | can_insert | can_read | can_update | role_name | table_name |
|---|---|---|---|---|---|
| False | False | True | False | anon | public.category |
| False | False | True | False | anon | public.products |
| False | False | True | False | authenticated | public.category |
| False | False | True | False | authenticated | public.products |

## Exposure vs grants vs RLS

- **Table exposure** (Data API settings): whether the `public` schema is reachable over REST at all.
- **Grants** (`GRANT SELECT`): which *operations* a role may attempt. anon/authenticated now have SELECT only, so a PATCH fails before any row is looked at (`42501 permission denied`).
- **RLS policies**: which *rows* a permitted SELECT returns. Categories: all rows. Products: only `is_available = true`.

A SQL Editor query runs as a privileged role, so it doesn't prove what the public can do. That's why the checks below go through the real API with the guest key.

## API requests (observed)

### Read requests

#### GET /rest/v1/category?select=id,name&order=id

```json
[
 {
  "id": 5,
  "name": "Pretty Pens"
 },
 {
  "id": 6,
  "name": "Sweet Treats"
 },
 {
  "id": 7,
  "name": "Desk Cuties"
 }
]
... 6 rows total
```
HTTP **200**

#### GET /rest/v1/products?select=id,name,price,category_id&order=id

```json
[
 {
  "id": 7,
  "name": "Bow Gel Pen Set",
  "price": 149.0,
  "category_id": 5
 },
 {
  "id": 8,
  "name": "Strawberry Milk Crayons",
  "price": 99.0,
  "category_id": 5
 },
 {
  "id": 9,
  "name": "Pastel Pencil Bundle",
  "price": 129.0,
  "category_id": 5
 }
]
... 23 rows total
```
HTTP **200**

#### GET /rest/v1/products?select=id,name,price&category_id=eq.6

```json
[
 {
  "id": 11,
  "name": "Strawberry Shortcake Cup",
  "price": 89.0
 },
 {
  "id": 12,
  "name": "Pink Glaze Donut",
  "price": 59.0
 },
 {
  "id": 13,
  "name": "Swirly Lollipops",
  "price": 49.0
 }
]
... 5 rows total
```
HTTP **200**

#### GET /rest/v1/products?select=id,name,price&price=lt.100&order=price.asc

```json
[
 {
  "id": 18,
  "name": "Heart Paper Clips",
  "price": 39.0
 },
 {
  "id": 13,
  "name": "Swirly Lollipops",
  "price": 49.0
 },
 {
  "id": 19,
  "name": "Sticky Memo Pad",
  "price": 59.0
 }
]
... 8 rows total
```
HTTP **200**

### Write attempts with the publishable (guest) key

Before: `[{"id":12,"price":59.00}]`

#### PATCH /rest/v1/products?id=eq.12
Body: `{"price": 59}`

```json
{
 "code": "42501",
 "details": null,
 "hint": "Grant the required privileges to the current role with: GRANT UPDATE ON public.products TO anon;",
 "message": "permission denied for table products"
}

```
HTTP **401**

#### POST /rest/v1/products
Body: `{"name":"Hacker Pen","image":"https://example.com/x.png","quantity":"1","price":1,"category_id":6}`

```json
{
 "code": "42501",
 "details": null,
 "hint": "Grant the required privileges to the current role with: GRANT INSERT ON public.products TO anon;",
 "message": "permission denied for table products"
}

```
HTTP **401**

After: `[{"id":12,"price":59.00}]` (unchanged), products visible: 23

### is_available policy check

1. As the project owner (SQL Editor) set `is_available = false` for product 12 (Pink Glaze Donut).
2. Guest GET for that product returned: `[]`; Sweet Treats now shows 4 products.
3. Restored `is_available = true`. Guest GET returned: `[{"id":12,"name":"Pink Glaze Donut"}]`; Sweet Treats shows 5 products again.
