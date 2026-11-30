-- Additive: Google Analytics 4 as a connected-account provider (ADR-016).
-- Enum values are added in their own migration because PostgreSQL cannot use
-- a new enum value in the transaction that adds it.
ALTER TYPE "social_media_dashboard"."IntegrationProvider" ADD VALUE IF NOT EXISTS 'GOOGLE_ANALYTICS';
ALTER TYPE "social_media_dashboard"."ConnectedAccountProvider" ADD VALUE IF NOT EXISTS 'GOOGLE_ANALYTICS';
