# ADR-016: Google Analytics 4 as a connected-account provider

Date: 2026-11-30. Status: accepted (stakeholder approval in chat, 2026-11-30).

## Context

`docs/product/scope.md` lists Google Analytics as a potential integration target, and the KPI catalogue (section 6) already defines website metrics: WEB-USERS, WEB-SESSIONS and WEB-PAGE-VIEWS. ADR-012 limited connected accounts to Meta, LinkedIn, YouTube and Zoho. The stakeholder asked for website analytics for the organisation's GA4 property and explicitly approved adding Google Analytics as a fifth connected-account provider, so that website data no longer depends on manual CSV exports.

## Decision

- Add `GOOGLE_ANALYTICS` to `ConnectedAccountProvider` and `IntegrationProvider` through additive enum migrations. No existing row changes.
- Reuse the existing Google OAuth web client (`INTEGRATION_GOOGLE_CLIENT_ID` and `INTEGRATION_GOOGLE_CLIENT_SECRET`) with the single read-only scope `https://www.googleapis.com/auth/analytics.readonly`. Discovery lists GA4 properties via the Admin API `accountSummaries`. Reports use the Data API `runReport` (read-only POST queries).
- Store GA4 properties as `SOCIAL` connected accounts, so that they use the existing account dashboard. The kind name is historical. Adding a separate website kind would rework schema and UI without changing behaviour.
- Account metrics are daily: `USERS` (activeUsers, WEB-USERS), `NEW_USERS`, `SESSIONS` (WEB-SESSIONS), `ENGAGED_SESSIONS`, `PAGE_VIEWS` (screenPageViews, WEB-PAGE-VIEWS) and `EVENT_COUNT`. All are RAW COUNT values with SUM aggregation. Following KQ-002, users and new users are labelled **Aggregated** because they are not deduplicated period uniques.
- Content is the top 10 pages by views for the synced period (CONTENT `PAGE_VIEWS`, LAST). The object id is a hash of host plus path, because paths can exceed the column length.
- Missing data is not zero: `keepEmptyRows` is not requested, so a day GA4 does not return stays missing. A day GA4 returns with zero values is stored as zero.
- No derived website KPI, such as conversion rate, is added in this change.
- YouTube and Google Analytics share one Google OAuth app. Google revokes every scope of a user's grant to that app, so disconnect skips provider revocation while another active Google-family account exists (`still_in_use`).

## Consequences

- Production needs the Google Analytics Data API and Admin API enabled in the Google Cloud project, and the `analytics.readonly` scope added to the consent screen. A publicly used app also needs Google verification.
- History is bounded by what GA4 still serves for the property.
- Metric definitions ship in migration `20261130100100_google_analytics_metric_definitions` and in the seed.
