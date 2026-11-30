-- Additive: approved website metrics (kpi-catalog section 6, KQ-002) for the
-- Google Analytics 4 connected-account provider. Daily users are summed for
-- period totals and labelled "Aggregated"; they are not deduplicated uniques.
WITH definition_values (code, scope, name, description, source_field, aggregation_strategy) AS (
  VALUES
    ('USERS', 'ACCOUNT', 'Aggregated users', 'Daily active users reported by Google Analytics 4 (WEB-USERS). Period totals sum daily values and are not deduplicated unique users.', 'activeUsers', 'SUM'),
    ('NEW_USERS', 'ACCOUNT', 'Aggregated new users', 'Daily first-time users reported by Google Analytics 4. Period totals sum daily values.', 'newUsers', 'SUM'),
    ('SESSIONS', 'ACCOUNT', 'Sessions', 'Daily sessions reported by Google Analytics 4 (WEB-SESSIONS).', 'sessions', 'SUM'),
    ('ENGAGED_SESSIONS', 'ACCOUNT', 'Engaged sessions', 'Daily engaged sessions reported by Google Analytics 4.', 'engagedSessions', 'SUM'),
    ('PAGE_VIEWS', 'ACCOUNT', 'Page views', 'Daily page and screen views reported by Google Analytics 4 (WEB-PAGE-VIEWS).', 'screenPageViews', 'SUM'),
    ('EVENT_COUNT', 'ACCOUNT', 'Event count', 'Daily events reported by Google Analytics 4.', 'eventCount', 'SUM'),
    ('PAGE_VIEWS', 'CONTENT', 'Page views', 'Page and screen views for one page over the synced period, reported by Google Analytics 4.', 'screenPageViews', 'LAST')
)
INSERT INTO "social_media_dashboard"."IntegrationMetricDefinition" (
  "id", "provider", "code", "scope", "name", "description", "sourceField",
  "definitionVersion", "unit", "aggregationStrategy", "weightingMetricCode",
  "nonNegative", "retentionDays", "active", "createdAt", "updatedAt"
)
SELECT
  (substr(hash.value, 1, 8) || '-' || substr(hash.value, 9, 4) || '-' || substr(hash.value, 13, 4) || '-' || substr(hash.value, 17, 4) || '-' || substr(hash.value, 21, 12))::uuid,
  'GOOGLE_ANALYTICS'::"social_media_dashboard"."IntegrationProvider",
  definitions.code,
  definitions.scope::"social_media_dashboard"."AccountAnalyticsScope",
  definitions.name,
  definitions.description,
  definitions.source_field,
  1,
  'COUNT'::"social_media_dashboard"."MetricUnit",
  definitions.aggregation_strategy::"social_media_dashboard"."AggregationStrategy",
  NULL,
  true,
  NULL,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM definition_values definitions
CROSS JOIN LATERAL (SELECT md5('GOOGLE_ANALYTICS:' || definitions.scope || ':' || definitions.code) AS value) hash
ON CONFLICT ("provider", "code", "scope", "definitionVersion") DO NOTHING;
