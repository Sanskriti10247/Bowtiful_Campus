-- Bowtiful Campus: SQL query exercises (Assignment 7)
-- Results observed on the seeded catalogue are in docs/evidence/a7-seed-and-queries.md

-- Q1a. List all categories
SELECT id, name, color
FROM public.category
ORDER BY id;

-- Q1b. List all products
SELECT id, name, quantity, price, category_id
FROM public.products
ORDER BY id;

-- Q2. Products belonging to one selected category (resolved by name, not a guessed ID)
SELECT p.id, p.name, p.quantity, p.price
FROM public.products p
WHERE p.category_id = (SELECT id FROM public.category WHERE name = 'Sweet Treats')
ORDER BY p.name;

-- Q3. Case-insensitive partial name search
SELECT id, name, price
FROM public.products
WHERE name ILIKE '%pen%'
ORDER BY name;

-- Q4a. Products priced below ₹100
SELECT id, name, price
FROM public.products
WHERE price < 100
ORDER BY price;

-- Q4b. All products sorted by ascending price
SELECT id, name, price
FROM public.products
ORDER BY price ASC, name;

-- Q5. Join products to their category names
SELECT p.name AS product, c.name AS category, p.price
FROM public.products p
JOIN public.category c ON c.id = p.category_id
ORDER BY c.name, p.name;

-- Q6. Count products per category, including categories with no products
SELECT c.name AS category, COUNT(p.id) AS product_count
FROM public.category c
LEFT JOIN public.products p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q7. Targeted update of ONE product's image, then verify only that row changed
UPDATE public.products
SET image = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cactus/3D/cactus_3d.png'
WHERE name = 'Desk Plant Pal'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Cozy Room');

SELECT id, name, image
FROM public.products
WHERE name = 'Desk Plant Pal';
