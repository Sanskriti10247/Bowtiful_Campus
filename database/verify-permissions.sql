-- Bowtiful Campus: inspect what the client roles can actually do (read-only queries)

-- RLS status
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- Existing policies (check here before adding new ones, to avoid duplicates)
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- Effective table privileges for the two client roles
SELECT role_name, table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name);
