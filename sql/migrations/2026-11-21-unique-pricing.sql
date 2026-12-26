-- Unique service pricing and 75% first-payment alignment.
-- Safe to run more than once.

UPDATE `services` SET
  `price_min` = CASE `id`
    WHEN 1 THEN 800000.00
    WHEN 2 THEN 1200000.00
    WHEN 3 THEN 22000000.00
    WHEN 4 THEN 15000000.00
    WHEN 5 THEN 12000000.00
    WHEN 6 THEN 3500000.00
    ELSE `price_min`
  END,
  `price_max` = CASE `id`
    WHEN 1 THEN 12000000.00
    WHEN 2 THEN 18000000.00
    WHEN 3 THEN 55000000.00
    WHEN 4 THEN 45000000.00
    WHEN 5 THEN NULL
    WHEN 6 THEN 9000000.00
    ELSE `price_max`
  END,
  `delivery_days` = CASE `id`
    WHEN 1 THEN 14
    WHEN 2 THEN 30
    WHEN 3 THEN 30
    WHEN 4 THEN 30
    WHEN 5 THEN 30
    WHEN 6 THEN 14
    ELSE `delivery_days`
  END,
  `price_note` = CASE `id`
    WHEN 1 THEN 'Professional company websites'
    WHEN 2 THEN 'Online stores & checkout'
    WHEN 3 THEN 'Multi-role business systems'
    WHEN 4 THEN 'Bespoke web applications'
    WHEN 5 THEN 'App Store & Google Play builds'
    WHEN 6 THEN 'Automated receipts & reports'
    ELSE `price_note`
  END
WHERE `id` BETWEEN 1 AND 6;
