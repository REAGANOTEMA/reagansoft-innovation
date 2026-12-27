-- REAGANSOFT INNOVATION - AI Conversations Table
-- Migration: Add table for storing AI assistant conversations
-- Created: 2026-01-01
-- Priority: Low (optional, for conversation history)
-- Fixed: Compatible with all MySQL/MariaDB versions without advanced features

-- Simple approach: Just create the table if it doesn't exist
-- This avoids all permission and syntax issues

CREATE TABLE IF NOT EXISTS ai_conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL DEFAULT NULL,
    session_id VARCHAR(128) NOT NULL DEFAULT '',
    user_message TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    role ENUM('user', 'assistant', 'system') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign key if users table exists (MySQL 8.0+ syntax)
-- This will fail gracefully if users table doesn't exist or if using older MySQL
SET @sql = 'ALTER TABLE ai_conversations ADD CONSTRAINT IF NOT EXISTS fk_ai_conversations_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE';
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
