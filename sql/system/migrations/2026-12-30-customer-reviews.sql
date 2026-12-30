-- Customer reviews / testimonials (additive, safe to re-run).
-- Reviews are submitted from the public site or client portal, held for
-- moderation, and only approved rows are exposed publicly.

CREATE TABLE IF NOT EXISTS `reviews` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned DEFAULT NULL,
  `service_id` int(10) unsigned DEFAULT NULL,
  `client_name` varchar(120) NOT NULL,
  `client_role` varchar(150) NOT NULL DEFAULT '',
  `client_company` varchar(150) NOT NULL DEFAULT '',
  `location` varchar(120) NOT NULL DEFAULT '',
  `rating` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `title` varchar(160) NOT NULL DEFAULT '',
  `body` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `admin_reply` text DEFAULT NULL,
  `replied_at` datetime DEFAULT NULL,
  `replied_by` int(10) unsigned DEFAULT NULL,
  `moderated_by` int(10) unsigned DEFAULT NULL,
  `moderated_at` datetime DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_reviews_status` (`status`,`created_at`),
  KEY `idx_reviews_service` (`service_id`),
  KEY `idx_reviews_user` (`user_id`),
  CONSTRAINT `reviews_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `reviews_service_fk` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
