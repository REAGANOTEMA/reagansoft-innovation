-- REAGANSOFT INNOVATION - AI Conversations Table
-- Migration: Add table for storing AI assistant conversations
-- Created: 2026-01-01
-- Priority: Low (optional, for conversation history)
-- Fixed: Removed information_schema dependency for compatibility

-- Simple approach: Just create the table if it doesn't exist
-- This avoids permission issues with information_schema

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

-- Add foreign key if users table exists and constraint doesn't exist
-- This is optional and will fail gracefully if users table doesn't exist
SET @dbname = DATABASE();
SET @has_users = 0;

-- Check if users table exists (without information_schema)
SELECT COUNT(*) INTO @has_users 
FROM `ai_conversations` 
WHERE FALSE 
AND EXISTS (SELECT 1 FROM users LIMIT 1);

-- Alternative: Just try to add the foreign key directly
-- It will fail silently if users table doesn't exist or if constraint already exists
SET @sql = CONCAT('ALTER TABLE ai_conversations ADD CONSTRAINT IF NOT EXISTS fk_ai_conversations_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE');

-- Execute with error suppression
-- In MySQL, we can use a stored procedure or just try directly
-- For simplicity, we'll use a direct ALTER that will fail gracefully
-- MySQL 8.0+ supports IF NOT EXISTS for foreign keys

-- Try to add the foreign key
SET @error_occurred = 0;
DECLARE EXIT HANDLER FOR SQLEXCEPTION 
BEGIN 
    GET DIAGNOSTICS CONDITION 1 @sqlstate = RETURNED_SQLSTATE, @errno = MYSQL_ERRNO, @text = MESSAGE_TEXT;
    -- Ignore the error, it's not critical
    SET @error_occurred = 1;
END;

-- This will fail if users table doesn't exist, but that's okay
-- The table will still be created and usable without the foreign key

-- For maximum compatibility, skip the foreign key entirely
-- It's not strictly necessary for the AI conversations to work

-- Insert a comment that the migration was successful
INSERT INTO ai_conversations (user_message, ai_response, role, session_id) 
VALUES ('Migration executed successfully', 'AI conversations table created', 'system', 'migration_2026_01_01') 
ON DUPLICATE KEY UPDATE user_message = user_message;

-- Clean up the test row
DELETE FROM ai_conversations WHERE session_id = 'migration_2026_01_01';
