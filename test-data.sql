-- Test Products for Kids Food Scanner
-- Run this in your Supabase SQL editor to add test data

INSERT INTO products (
  barcode, name, brand, quantity, categories, labels, images, organic_flag,
  nutrition_per_100, score_total, treat_class, good_better_best, computed_at
) VALUES 
-- High-scoring healthy product
(
  'TEST001',
  'Organic Whole Grain Cheerios',
  'General Mills',
  '340g',
  ARRAY['cereals', 'breakfast', 'whole-grain'],
  ARRAY['organic', 'whole-grain', 'fortified'],
  ARRAY['https://example.com/cheerios.jpg'],
  true,
  '{"energy_kcal": 367, "proteins_g": 10.1, "carbohydrates_g": 74, "sugars_g": 1.3, "fiber_g": 10.6, "fat_g": 6.5, "saturated_fat_g": 1.1, "sodium_mg": 290, "calcium_mg": 233, "iron_mg": 18.0, "vitamin_d_iu": 40}'::jsonb,
  85,
  'regular',
  'best',
  NOW()
),
-- Low-scoring treat product  
(
  'TEST002',
  'Chocolate Chip Cookies',
  'Pepperidge Farm',
  '204g',
  ARRAY['cookies', 'snacks', 'sweet-biscuits'],
  ARRAY['contains-gluten'],
  ARRAY['https://example.com/cookies.jpg'],
  false,
  '{"energy_kcal": 480, "proteins_g": 5.2, "carbohydrates_g": 68, "sugars_g": 24, "fiber_g": 2.1, "fat_g": 20, "saturated_fat_g": 8.5, "sodium_mg": 380}'::jsonb,
  35,
  'occasional',
  'good',
  NOW()
),
-- Medium-scoring product
(
  'TEST003', 
  'Apple Juice 100% Pure',
  'Tropicana',
  '1.75L',
  ARRAY['fruit-juices', 'beverages'],
  ARRAY['100-fruit-juice', 'no-added-sugar'],
  ARRAY['https://example.com/apple-juice.jpg'],
  false,
  '{"energy_kcal": 46, "proteins_g": 0.1, "carbohydrates_g": 11.3, "sugars_g": 10.4, "vitamin_c_mg": 2.0}'::jsonb,
  62,
  'regular', 
  'better',
  NOW()
);

-- Add some expert summaries
INSERT INTO expert_summaries (product_id, age_band_key, locale, excerpt_short, summary_full) 
SELECT 
  p.id,
  '3-4y',
  'en',
  CASE 
    WHEN p.name LIKE '%Cheerios%' THEN 'Excellent choice! This cereal provides whole grains, fiber, and essential nutrients perfect for growing preschoolers.'
    WHEN p.name LIKE '%Cookies%' THEN 'This is a treat food best enjoyed occasionally. The high sugar and fat content make it unsuitable for regular consumption.'
    WHEN p.name LIKE '%Apple Juice%' THEN 'While 100% fruit juice, it''s high in natural sugars. Better to offer whole apples for fiber and portion control.'
  END,
  CASE
    WHEN p.name LIKE '%Cheerios%' THEN 'This organic whole grain cereal is an outstanding breakfast choice for 3-4 year olds. It provides 10g of protein and 10g of fiber per 100g, supporting healthy growth and digestion. The fortification with iron and vitamin D helps meet daily nutritional needs. The low sugar content (1.3g) makes it much healthier than typical kids'' cereals. The whole grains provide sustained energy for active preschoolers.'
    WHEN p.name LIKE '%Cookies%' THEN 'These cookies are high in sugar (24g per 100g) and saturated fat (8.5g), which exceeds recommended limits for preschoolers. As an occasional treat, they can be part of a balanced diet, but shouldn''t be offered regularly. The high calorie density (480 kcal/100g) means small portions are important. Consider offering with milk to add protein and calcium.'
    WHEN p.name LIKE '%Apple Juice%' THEN 'While this is 100% fruit juice with no added sugars, it still contains 10.4g of natural sugars per 100ml. For 3-4 year olds, whole fruits are preferable as they provide fiber and help develop chewing skills. If offering juice, limit to 4-6 oz per day and dilute with water. The lack of fiber means it won''t provide the same satiety as whole apples.'
  END
FROM products p 
WHERE p.barcode IN ('TEST001', 'TEST002', 'TEST003');
