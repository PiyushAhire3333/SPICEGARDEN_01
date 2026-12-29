/*
# Seed Indian hotel menu items

1. Plain-English explanation
Fills the menu with common Indian hotel dishes across categories, priced in
Indian Rupees, so the ordering app opens with a real menu instead of an empty
list.

2. New Tables
- None.

3. Modified Tables
- `menu_items`: inserts starter rows (idempotent - a dish is only inserted if
  no row with the same name exists).

4. Security
- No changes; grants and RLS from the previous migration apply.
*/

INSERT INTO menu_items (name, description, price_inr, category, is_veg)
SELECT * FROM (VALUES
  ('Paneer Tikka', 'Char-grilled cottage cheese cubes with mint chutney', 280, 'Starters', true),
  ('Veg Spring Rolls', 'Crispy rolls stuffed with spiced vegetables', 190, 'Starters', true),
  ('Chicken 65', 'Fiery South Indian fried chicken with curry leaves', 320, 'Starters', false),
  ('Tandoori Chicken (Half)', 'Clay-oven chicken marinated in yogurt and spices', 360, 'Starters', false),
  ('Amritsari Fish Fry', 'Gram-flour battered fish with ajwain', 380, 'Starters', false),
  ('Butter Chicken', 'Velvety tomato gravy with tandoori chicken', 420, 'Main Course', false),
  ('Paneer Butter Masala', 'Cottage cheese in rich cashew-tomato gravy', 340, 'Main Course', true),
  ('Dal Makhani', 'Slow-cooked black lentils with butter', 260, 'Main Course', true),
  ('Rogan Josh', 'Slow-braised mutton in aromatic Kashmiri spices', 480, 'Main Course', false),
  ('Chana Masala', 'Chickpeas simmered in tangy punjabi masala', 240, 'Main Course', true),
  ('Malabar Prawn Curry', 'Prawns in coconut milk with curry leaves', 520, 'Main Course', false),
  ('Butter Naan', 'Tandoor-baked leavened bread brushed with butter', 60, 'Breads', true),
  ('Garlic Naan', 'Naan topped with garlic butter and coriander', 80, 'Breads', true),
  ('Tandoori Roti', 'Whole wheat roti from the clay oven', 35, 'Breads', true),
  ('Laccha Paratha', 'Flaky multi-layered paratha', 70, 'Breads', true),
  ('Hyderabadi Veg Biryani', 'Layered basmati rice with vegetables and raita', 300, 'Rice & Biryani', true),
  ('Hyderabadi Chicken Biryani', 'Dum-cooked biryani with chicken and raita', 380, 'Rice & Biryani', false),
  ('Jeera Rice', 'Basmati rice tempered with cumin', 180, 'Rice & Biryani', true),
  ('Veg Thali', 'Complete meal - 2 sabzi, dal, rice, 3 rotis, salad, dessert', 350, 'Thali & Combos', true),
  ('Non-Veg Thali', 'Chicken curry, dal, rice, 3 rotis, salad, dessert', 450, 'Thali & Combos', false),
  ('Gulab Jamun (2 pcs)', 'Warm milk dumplings in cardamom syrup', 120, 'Desserts', true),
  ('Gajar Ka Halwa', 'Slow-cooked carrot pudding with nuts', 150, 'Desserts', true),
  ('Rasmalai (2 pcs)', 'Chilled cottage cheese discs in saffron milk', 160, 'Desserts', true),
  ('Masala Chai', 'Indian spiced tea', 60, 'Beverages', true),
  ('Filter Coffee', 'South Indian style decoction coffee', 80, 'Beverages', true),
  ('Sweet Lassi', 'Creamy yogurt drink with cardamom', 110, 'Beverages', true),
  ('Fresh Lime Soda', 'Lemon soda, sweet or salted', 90, 'Beverages', true),
  ('Mango Lassi', 'Yogurt drink blended with alphonso mango', 140, 'Beverages', true)
) AS seed(name, description, price_inr, category, is_veg)
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE menu_items.name = seed.name);
