-- Bowtiful Campus: catalogue schema
-- Run once in the Supabase SQL Editor of a fresh development project.
-- One category has many products (products.category_id → category.id).

CREATE TABLE public.category (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text NOT NULL UNIQUE,
  image      text NOT NULL,
  -- pastel tile colour used by the app's category cards
  color      text NOT NULL DEFAULT '#FFE3EC',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         text NOT NULL,
  image        text NOT NULL,
  quantity     text NOT NULL,
  price        numeric(10, 2) NOT NULL CHECK (price >= 0),
  stock        integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_available boolean NOT NULL DEFAULT true,
  -- ON DELETE RESTRICT: a category that still has products cannot be deleted
  category_id  bigint NOT NULL REFERENCES public.category (id) ON DELETE RESTRICT,
  created_at   timestamptz NOT NULL DEFAULT now(),
  -- the same product name cannot be seeded twice into one category
  UNIQUE (category_id, name)
);

CREATE INDEX products_category_id_idx ON public.products (category_id);

-- Row Level Security on, with no policies yet: clients can't read or write rows.
-- Read-only SELECT policies are added in permissions.sql (Assignment 8).
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
