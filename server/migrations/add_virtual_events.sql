-- Migration: Add virtual events features
-- Add additional fields for virtual events

ALTER TABLE events
ADD COLUMN IF NOT EXISTS streaming_platform VARCHAR(50), -- youtube, zoom, facebook, twitch, custom
ADD COLUMN IF NOT EXISTS stream_url TEXT,
ADD COLUMN IF NOT EXISTS recording_url TEXT,
ADD COLUMN IF NOT EXISTS chat_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS chat_url TEXT,
ADD COLUMN IF NOT EXISTS requires_registration BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS max_attendees INTEGER,
ADD COLUMN IF NOT EXISTS timezone VARCHAR(50) DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS event_format VARCHAR(20) DEFAULT 'in-person'; -- in-person, virtual, hybrid

-- Update existing virtual events to have format 'virtual'
UPDATE events 
SET event_format = 'virtual' 
WHERE is_virtual = true;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_events_format ON events(event_format);
CREATE INDEX IF NOT EXISTS idx_events_virtual ON events(is_virtual);
