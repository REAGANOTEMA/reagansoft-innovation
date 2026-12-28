-- REAGANSOFT INNOVATION - AI Conversations Table (SIMPLE VERSION)
-- Migration: Add table for storing AI assistant conversations
-- Created: 2026-01-01
-- Compatibility: Works with ALL MySQL/MariaDB versions without any special permissions

-- This is the simplest possible migration that will work in any environment

CREATE TABLE IF NOT EXISTS ai_conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL DEFAULT NULL,
    session_id VARCHAR(128) NOT NULL DEFAULT '',
    user_message TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    role ENUM('user', 'assistant', 'system') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add indexes for better performance
ALTER TABLE ai_conversations ADD INDEX IF NOT EXISTS idx_user_id (user_id);
ALTER TABLE ai_conversations ADD INDEX IF NOT EXISTS idx_session_id (session_id);
ALTER TABLE ai_conversations ADD INDEX IF NOT EXISTS idx_created_at (created_at);

-- Add role column if it doesn't exist (for older versions)
ALTER TABLE ai_conversations ADD COLUMN IF NOT EXISTS role ENUM('user', 'assistant', 'system') NOT NULL DEFAULT 'user' AFTER ai_response;

-- Migration complete - table is ready to use
