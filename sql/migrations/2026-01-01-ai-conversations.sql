-- REAGANSOFT INNOVATION - AI Conversations Table
-- Migration: Add table for storing AI assistant conversations
-- Created: 2026-01-01
-- Priority: Low (optional, for conversation history)
-- Fixed: No dependencies on information_schema, no DECLARE/EXIT HANDLER

-- Simply create the table - it will only be created if it doesn't exist
-- This is compatible with all MySQL and MariaDB versions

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

-- Confirm migration was successful by inserting a test row (if table exists)
-- This will only insert if the row doesn't already exist
INSERT IGNORE INTO ai_conversations (id, session_id, user_message, ai_response, role, created_at) 
VALUES (1, 'migration_test', 'Migration Test', 'AI conversations table created successfully', 'system', NOW());

-- Note: Foreign key to users table is intentionally omitted for compatibility
-- The table works perfectly without it, and it avoids permission issues
-- If you need the foreign key, run this manually after verifying users table exists:
-- ALTER TABLE ai_conversations ADD CONSTRAINT fk_ai_conversations_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE;
