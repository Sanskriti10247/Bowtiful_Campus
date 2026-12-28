-- Bowtiful Campus: controlled constraint tests
-- Everything runs inside a transaction that is rolled back, so no test rows are kept.
-- Each DO block expects one specific error and fails loudly if it does not happen.
-- The final SELECT lists every test that passed.

BEGIN;

CREATE TEMP TABLE test_results (test text, result text) ON COMMIT DROP;

-- 1. A new category receives a generated ID.
INSERT INTO public.category (name, image)
VALUES ('Constraint Test Shelf', 'https://example.com/test.png');

DO $$
BEGIN
  IF (SELECT id FROM public.category WHERE name = 'Constraint Test Shelf') IS NULL THEN
    RAISE EXCEPTION 'expected a generated category id';
  END IF;
  INSERT INTO test_results VALUES ('generated id assigned', 'PASS');
END $$;

-- 2. Negative price is rejected by the CHECK constraint.
DO $$
BEGIN
  INSERT INTO public.products (name, image, quantity, price, category_id)
  SELECT 'Negative Pen', 'https://example.com/pen.png', '1 pen', -5, id
  FROM public.category WHERE name = 'Constraint Test Shelf';
  RAISE EXCEPTION 'FAIL: negative price was accepted';
EXCEPTION WHEN check_violation THEN
  INSERT INTO test_results VALUES ('negative price rejected', 'PASS');
END $$;

-- 3. A product pointing at a category that does not exist is rejected.
DO $$
BEGIN
  INSERT INTO public.products (name, image, quantity, price, category_id)
  VALUES ('Orphan Pen', 'https://example.com/pen.png', '1 pen', 10, 999999);
  RAISE EXCEPTION 'FAIL: invalid category reference was accepted';
EXCEPTION WHEN foreign_key_violation THEN
  INSERT INTO test_results VALUES ('invalid category_id rejected', 'PASS');
END $$;

-- 4. Required fields cannot be null.
DO $$
BEGIN
  INSERT INTO public.category (name, image) VALUES ('No Image Shelf', NULL);
  RAISE EXCEPTION 'FAIL: null image was accepted';
EXCEPTION WHEN not_null_violation THEN
  INSERT INTO test_results VALUES ('null category image rejected', 'PASS');
END $$;

-- 5. A category that still has products cannot be deleted.
INSERT INTO public.products (name, image, quantity, price, category_id)
SELECT 'Test Pen', 'https://example.com/pen.png', '1 pen', 10, id
FROM public.category WHERE name = 'Constraint Test Shelf';

DO $$
BEGIN
  DELETE FROM public.category WHERE name = 'Constraint Test Shelf';
  RAISE EXCEPTION 'FAIL: referenced category was deleted';
EXCEPTION WHEN foreign_key_violation THEN
  INSERT INTO test_results VALUES ('referenced category cannot be deleted', 'PASS');
END $$;

-- 6. RLS is enabled on both tables.
INSERT INTO test_results
SELECT 'RLS enabled on ' || tablename, CASE WHEN rowsecurity THEN 'PASS' ELSE 'FAIL' END
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

SELECT * FROM test_results;

ROLLBACK;
