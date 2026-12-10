-- ==============================================================================
-- HUTECO INFRASTRUCTURE DEVELOPMENT PRIVATE LIMITED
-- Migration 002: Seed Demo Estimate Settings & Sample Material Rates
-- IMPORTANT: These are clearly flagged as DEMO / SAMPLE rates (is_demo = TRUE)
-- and must be reviewed and replaced by an authorised HUTECO admin before production.
-- ==============================================================================

INSERT INTO public.estimate_settings
  (building_type, finish_level, rate_per_sqft, labour_pct, other_charges_pct, validity_days, is_demo, active)
VALUES
  ('Residential', 'Basic',    1650.00, 26.00, 5.00, 15, TRUE, TRUE),
  ('Residential', 'Standard', 2100.00, 25.00, 5.00, 15, TRUE, TRUE),
  ('Residential', 'Premium',  2750.00, 24.00, 6.00, 15, TRUE, TRUE),
  ('Commercial',  'Basic',    1850.00, 25.00, 5.00, 15, TRUE, TRUE),
  ('Commercial',  'Standard', 2350.00, 24.00, 6.00, 15, TRUE, TRUE),
  ('Commercial',  'Premium',  3100.00, 23.00, 6.00, 15, TRUE, TRUE),
  ('Other',       'Basic',    1550.00, 25.00, 5.00, 15, TRUE, TRUE),
  ('Other',       'Standard', 1950.00, 25.00, 5.00, 15, TRUE, TRUE),
  ('Other',       'Premium',  2550.00, 24.00, 6.00, 15, TRUE, TRUE)
ON CONFLICT (building_type, finish_level) DO NOTHING;

-- Seed Materials
INSERT INTO public.materials (slug, name, unit, category, default_wastage_pct, active)
VALUES
  ('bricks',    'Clay / Modular Bricks',       'Nos',   'Masonry',    5.00, TRUE),
  ('cement',    'OPC / PPC Cement (50kg Bag)', 'Bags',  'Binding',    3.00, TRUE),
  ('sand',      'M-Sand / River Sand',         'CFT',   'Aggregates', 5.00, TRUE),
  ('aggregate', 'Coarse Aggregate (20mm/12mm)','CFT',   'Aggregates', 5.00, TRUE),
  ('steel',     'TMT Reinforcement Steel',     'Kg',    'Structural', 3.00, TRUE),
  ('concrete',  'Ready-Mix / Site Concrete',   'Cu.Ft', 'Structural', 3.00, TRUE),
  ('tiles',     'Flooring & Wall Tiles',       'Sq.Ft', 'Finishing',  7.00, TRUE),
  ('paint',     'Interior & Exterior Paint',   'Litre', 'Finishing',  5.00, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Seed Demo Material Prices
INSERT INTO public.material_prices (material_id, unit_price, active, is_demo)
SELECT id,
  CASE slug
    WHEN 'bricks'    THEN 9.50
    WHEN 'cement'    THEN 395.00
    WHEN 'sand'      THEN 58.00
    WHEN 'aggregate' THEN 48.00
    WHEN 'steel'     THEN 74.00
    WHEN 'concrete'  THEN 195.00
    WHEN 'tiles'     THEN 85.00
    WHEN 'paint'     THEN 340.00
    ELSE 100.00
  END,
  TRUE,
  TRUE
FROM public.materials m
WHERE NOT EXISTS (
  SELECT 1 FROM public.material_prices mp WHERE mp.material_id = m.id AND mp.active = TRUE
);
