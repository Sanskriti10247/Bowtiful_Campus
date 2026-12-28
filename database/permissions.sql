-- Bowtiful Campus: read-only Data API for the catalogue (Assignment 8)
-- Three separate layers:
--   1. Exposure  – the public schema is served by the Data API (Project Settings → Data API).
--   2. Grants    – WHICH OPERATIONS a role may run on a table (here: SELECT only).
--   3. RLS       – WHICH ROWS a permitted operation can see (policies below).
-- Before this script a fresh project gave anon/authenticated full INSERT/UPDATE/DELETE grants
-- (see docs/evidence/a8-api-security.md), so we revoke them first.

-- Grants: read-only for both client roles
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- RLS stays enabled (set in schema.sql); re-stating it is harmless
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Policies: drop-if-exists first so re-running never creates duplicates
DROP POLICY IF EXISTS "Anyone can read categories" ON public.category;
CREATE POLICY "Anyone can read categories"
ON public.category FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can read available products" ON public.products;
CREATE POLICY "Anyone can read available products"
ON public.products FOR SELECT TO anon, authenticated
USING (is_available = true);

-- No INSERT / UPDATE / DELETE policies on purpose: clients can never write to the catalogue.
