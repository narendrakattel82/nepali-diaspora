-- Migration: Add email verification fields
-- Add email verification capability to user accounts

ALTER TABLE users
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS verification_token_expires TIMESTAMP;

-- Add index for faster verification token lookups
CREATE INDEX IF NOT EXISTS idx_users_verification_token ON users(verification_token);

-- Update existing users to be verified (optional - for backwards compatibility)
-- Comment out if you want existing users to verify their emails
UPDATE users SET email_verified = true WHERE verification_token IS NULL;
