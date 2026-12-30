-- Visitor intelligence: non-destructive, additive only.
-- Tracks anonymous website visits for the owner/admin console.
-- No credentials, form contents or secrets are stored in these tables.

CREATE TABLE IF NOT EXISTS `visitor_sessions` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `visitor_uid` varchar(64) NOT NULL,
  `session_hash` varchar(64) DEFAULT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `device_type` varchar(20) NOT NULL DEFAULT 'unknown',
  `browser` varchar(60) DEFAULT NULL,
  `os` varchar(60) DEFAULT NULL,
  `country` varchar(90) DEFAULT NULL,
  `region` varchar(90) DEFAULT NULL,
  `city` varchar(90) DEFAULT NULL,
  `language` varchar(40) DEFAULT NULL,
  `timezone` varchar(80) DEFAULT NULL,
  `screen` varchar(30) DEFAULT NULL,
  `referrer` varchar(500) DEFAULT NULL,
  `referrer_host` varchar(190) DEFAULT NULL,
  `landing_page` varchar(255) DEFAULT NULL,
  `current_page` varchar(255) DEFAULT NULL,
  `pages_viewed` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `is_bot` tinyint(1) NOT NULL DEFAULT 0,
  `alerted_at` datetime DEFAULT NULL,
  `first_seen` datetime NOT NULL,
  `last_seen` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_vs_uid` (`visitor_uid`),
  KEY `idx_vs_session` (`session_hash`),
  KEY `idx_vs_user` (`user_id`),
  KEY `idx_vs_last_seen` (`last_seen`),
  KEY `idx_vs_first_seen` (`first_seen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `visitor_pageviews` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `visitor_id` bigint(20) UNSIGNED NOT NULL,
  `page_path` varchar(255) NOT NULL,
  `page_title` varchar(190) DEFAULT NULL,
  `referrer` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_vp_visitor` (`visitor_id`),
  KEY `idx_vp_created` (`created_at`),
  KEY `idx_vp_path` (`page_path`),
  CONSTRAINT `fk_vp_visitor` FOREIGN KEY (`visitor_id`) REFERENCES `visitor_sessions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
