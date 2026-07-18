DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'clipstatus') THEN
        CREATE TYPE clipstatus AS ENUM ('pending', 'processing', 'completed', 'failed');
    END IF;
END $$;

ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'downloading_video';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'video_downloaded';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'transcribing';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'transcribed';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'ai_processing';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'ai_processed';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'generating_clips';
ALTER TYPE generationstatus ADD VALUE IF NOT EXISTS 'partially_completed';

ALTER TABLE clip_generation
    ADD COLUMN IF NOT EXISTS video_path VARCHAR(1000);

ALTER TABLE video_clips
    ALTER COLUMN clip_url DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS clip_status clipstatus NOT NULL DEFAULT 'pending';
