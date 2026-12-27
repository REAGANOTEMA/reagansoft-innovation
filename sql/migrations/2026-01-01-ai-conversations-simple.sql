-- REAGANSOFT INNOVATION - AI Conversations Table (SIMPLE VERSION)
-- Migration: Add table for storing AI assistant conversations
-- Created: 2026-01-01
-- Compatibility: Works with standard MySQL user permissions
-- No information_schema access required

-- Simply create the table - it will only be created if it doesn't exist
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

-- Note: The foreign key to users table is omitted for compatibility
-- It's not strictly necessary for the AI conversations to function
-- The table will still work correctly without it

-- Confirm migration was successful
-- This will only insert if the table exists and the row doesn't
INSERT IGNORE INTO ai_conversations (id, user_message, ai_response, role, session_id, created_at) 
VALUES (1, 'Migration Test', 'AI conversations table created successfully', 'system', 'migration_test', NOW());
