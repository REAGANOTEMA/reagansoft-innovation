-- REAGANSOFT INNOVATION - Unique Service Pricing Migration
-- Aligns database prices with company standards and 75% first-payment policy
-- Safe to run multiple times - uses UPDATE with WHERE clause

UPDATE `services` SET
  `price_min` = CASE `id`
    WHEN 1 THEN 750000.00       -- Website Design and Development
    WHEN 2 THEN 1200000.00      -- Mobile Application Development  
    WHEN 3 THEN 2500000.00      -- Custom Software Systems
    WHEN 4 THEN 1500000.00      -- School Management Systems
    WHEN 5 THEN 2000000.00      -- Hotel Management Systems
    WHEN 6 THEN 2500000.00      -- Business ERP and Automation
    ELSE `price_min`
  END,
  `price_max` = CASE `id`
    WHEN 1 THEN 12000000.00     -- Website Design and Development
    WHEN 2 THEN 55000000.00     -- Mobile Application Development
    WHEN 3 THEN 55000000.00     -- Custom Software Systems
    WHEN 4 THEN 45000000.00     -- School Management Systems
    WHEN 5 THEN 45000000.00     -- Hotel Management Systems
    WHEN 6 THEN 55000000.00     -- Business ERP and Automation
    ELSE `price_max`
  END,
  `delivery_days` = CASE `id`
    WHEN 1 THEN 14             -- Website: 2-6 weeks
    WHEN 2 THEN 90             -- Mobile Apps: 6-12 weeks
    WHEN 3 THEN 90             -- Custom Systems: 6-12 weeks
    WHEN 4 THEN 30             -- School Systems: 4-8 weeks
    WHEN 5 THEN 30             -- Hotel Systems: 4-10 weeks
    WHEN 6 THEN 90             -- Business ERP: 6-12 weeks
    ELSE `delivery_days`
  END,
  `price_note` = CASE `id`
    WHEN 1 THEN 'Professional company websites - From 750,000 UGX + 75% deposit'
    WHEN 2 THEN 'Mobile apps for iOS/Android - From 3,000,000 UGX + 75% deposit'
    WHEN 3 THEN 'Custom business systems - From 2,500,000 UGX + 75% deposit'
    WHEN 4 THEN 'School management systems - From 1,500,000 UGX + 75% deposit'
    WHEN 5 THEN 'Hotel management systems - From 2,000,000 UGX + 75% deposit'
    WHEN 6 THEN 'Business ERP & automation - From 2,500,000 UGX + 75% deposit'
    ELSE `price_note`
  END
WHERE `id` BETWEEN 1 AND 6;
