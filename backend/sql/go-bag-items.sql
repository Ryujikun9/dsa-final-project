-- Emergency Go-Bag checklist items for the Information Center dashboard.
-- Generated from backend/src/main/resources/seed/go-bag-items.json; edit that file and regenerate
-- instead of editing this one, so the seed data and the database stay the same.
--
-- Replaces every row in go_bag_items. Run it in the Supabase SQL editor.
-- The dashboard shows 15 items (3 columns of 5); keep names short (about 22 characters) so they fit.

BEGIN;

TRUNCATE TABLE public.go_bag_items RESTART IDENTITY;

INSERT INTO public.go_bag_items
  (display_order, name, is_active)
VALUES
  (1, 'Drinking Water', true),
  (2, 'Ready-to-Eat Food', true),
  (3, 'First Aid Kit', true),
  (4, 'Maintenance Medicines', true),
  (5, 'N95 Face Masks', true),
  (6, 'Flashlight & Batteries', true),
  (7, 'Battery-Powered Radio', true),
  (8, 'Charged Power Bank', true),
  (9, 'Emergency Whistle', true),
  (10, 'Cash in Small Bills', true),
  (11, 'Change of Clothes', true),
  (12, 'Blanket & Raincoat', true),
  (13, 'Hygiene Kit', true),
  (14, 'IDs & Documents', true),
  (15, 'Safety Goggles', true);

COMMIT;
