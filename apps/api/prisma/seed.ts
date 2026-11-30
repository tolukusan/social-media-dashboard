import 'dotenv/config';
import argon2 from 'argon2';
import { getAdminSeedAction } from '../src/seed-admin-policy.js';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  PrismaClient,
  AggregationStrategy,
  AccountAnalyticsScope,
  IntegrationProvider,
  MetricKind,
  MetricUnit,
} from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});
const channels = [
  ['SOCIAL', 'Social Media Marketing'],
  ['WEBSITE', 'Website / Content Marketing'],
  ['EMAIL', 'Email Marketing'],
  ['SEO', 'Search Engine Optimisation'],
  ['ADVERTISING', 'Online Advertising'],
  ['OTHER', 'Other Digital Marketing Channels'],
] as const;
const platforms = [
  ['SOCIAL', 'FACEBOOK', 'Facebook'],
  ['SOCIAL', 'INSTAGRAM', 'Instagram'],
  ['SOCIAL', 'TIKTOK', 'TikTok'],
  ['WEBSITE', 'COMPANY_WEBSITE', 'Company Website'],
  ['EMAIL', 'EMAIL_GENERIC', 'Email / Generic Email Platform'],
  ['SEO', 'GOOGLE_SEARCH', 'Google Search'],
  ['ADVERTISING', 'GOOGLE_ADS', 'Google Ads'],
  ['ADVERTISING', 'FACEBOOK_ADS', 'Facebook Ads'],
  ['ADVERTISING', 'INSTAGRAM_ADS', 'Instagram Ads'],
  ['ADVERTISING', 'LINKEDIN_ADS', 'LinkedIn Ads'],
  ['EMAIL', 'ZOHO_CAMPAIGNS', 'Zoho Campaigns'],
  ['OTHER', 'OTHER', 'Other Platform'],
] as const;
const metrics: Array<
  [string, string, MetricKind, MetricUnit, AggregationStrategy, string[]]
> = [
  [
    'SM_REACH',
    'Reach',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_IMPRESSIONS',
    'Impressions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_ENGAGEMENTS',
    'Engagements',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_LINK_CLICKS',
    'Link Clicks',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_FOLLOWERS_GAINED',
    'Followers Gained',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_VIEWS',
    'Views',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_PROFILE_VISITS',
    'Profile / Page Visits',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_VIEWERS',
    'Unique Viewers',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SOCIAL'],
  ],
  [
    'SM_ENGAGEMENT_RATE',
    'Engagement Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['SOCIAL'],
  ],
  [
    'SM_CTR',
    'Social Click-Through Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['SOCIAL'],
  ],
  [
    'WEB_USERS',
    'Users',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['WEBSITE'],
  ],
  [
    'WEB_SESSIONS',
    'Sessions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['WEBSITE'],
  ],
  [
    'WEB_PAGE_VIEWS',
    'Page Views',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['WEBSITE'],
  ],
  [
    'WEB_CONVERSIONS',
    'Conversions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['WEBSITE'],
  ],
  [
    'WEB_CONVERSION_RATE',
    'Website Conversion Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['WEBSITE'],
  ],
  [
    'EMAIL_SENT',
    'Emails Sent',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_DELIVERED',
    'Emails Delivered',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_OPENS',
    'Opens',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_CLICKS',
    'Email Clicks',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_UNSUBSCRIBES',
    'Unsubscribes',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_CONVERSIONS',
    'Email Conversions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_BOUNCES',
    'Bounces',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_HARD_BOUNCES',
    'Hard Bounces',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_SOFT_BOUNCES',
    'Soft Bounces',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_SPAM_COMPLAINTS',
    'Spam Complaints',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['EMAIL'],
  ],
  [
    'EMAIL_OPEN_RATE',
    'Open Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['EMAIL'],
  ],
  [
    'EMAIL_CTR',
    'Email Click-Through Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['EMAIL'],
  ],
  [
    'EMAIL_CONVERSION_RATE',
    'Email Conversion Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['EMAIL'],
  ],
  [
    'ADS_IMPRESSIONS',
    'Advertising Impressions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['ADVERTISING'],
  ],
  [
    'ADS_REACH',
    'Advertising Reach',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['ADVERTISING'],
  ],
  [
    'ADS_CLICKS',
    'Advertising Clicks',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['ADVERTISING'],
  ],
  [
    'ADS_SPEND',
    'Advertising Spend',
    MetricKind.RAW,
    MetricUnit.CURRENCY,
    AggregationStrategy.SUM,
    ['ADVERTISING'],
  ],
  [
    'ADS_CONVERSIONS',
    'Advertising Conversions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['ADVERTISING'],
  ],
  [
    'ADS_CTR',
    'Advertising CTR',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['ADVERTISING'],
  ],
  [
    'ADS_CPC',
    'Cost per Click',
    MetricKind.DERIVED,
    MetricUnit.CURRENCY,
    AggregationStrategy.DERIVED,
    ['ADVERTISING'],
  ],
  [
    'ADS_CONVERSION_RATE',
    'Advertising Conversion Rate',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['ADVERTISING'],
  ],
  [
    'SEO_ORGANIC_TRAFFIC',
    'Organic Traffic',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SEO'],
  ],
  [
    'SEO_SEARCH_IMPRESSIONS',
    'Search Impressions',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SEO'],
  ],
  [
    'SEO_SEARCH_CLICKS',
    'Search Clicks',
    MetricKind.RAW,
    MetricUnit.COUNT,
    AggregationStrategy.SUM,
    ['SEO'],
  ],
  [
    'SEO_AVG_POSITION',
    'Average Search Position',
    MetricKind.RAW,
    MetricUnit.POSITION,
    AggregationStrategy.WEIGHTED_AVERAGE,
    ['SEO'],
  ],
  [
    'SEO_CTR',
    'Search CTR',
    MetricKind.DERIVED,
    MetricUnit.PERCENT,
    AggregationStrategy.DERIVED,
    ['SEO'],
  ],
];

type AccountMetricSeed = {
  provider: IntegrationProvider;
  code: string;
  scope: AccountAnalyticsScope;
  name: string;
  description: string;
  sourceField: string;
  unit: MetricUnit;
  aggregationStrategy?: AggregationStrategy;
  weightingMetricCode?: string;
  nonNegative?: boolean;
  retentionDays?: number;
};

function providerMetrics(
  provider: IntegrationProvider,
  scope: AccountAnalyticsScope,
  retentionDays: number | undefined,
  definitions: Array<[string, string, string, MetricUnit, AggregationStrategy]>,
): AccountMetricSeed[] {
  return definitions.map(
    ([code, name, sourceField, unit, aggregationStrategy]) => ({
      provider,
      code,
      scope,
      name,
      description: `${name} reported by ${provider} for ${scope.toLowerCase()} analytics. The source field and aggregation strategy are provider-specific.`,
      sourceField,
      unit,
      aggregationStrategy,
      retentionDays,
    }),
  );
}

const accountMetricDefinitions: AccountMetricSeed[] = [
  {
    provider: IntegrationProvider.FACEBOOK_ADS,
    code: 'ADS_IMPRESSIONS',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'Facebook ad impressions',
    description:
      'Paid Facebook ad impressions reported by the Meta advertising API. This is not organic Page reach or impressions.',
    sourceField: 'impressions',
    unit: MetricUnit.COUNT,
  },
  {
    provider: IntegrationProvider.FACEBOOK_ADS,
    code: 'ADS_CLICKS',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'Facebook ad clicks',
    description:
      'Paid Facebook ad clicks reported by the Meta advertising API. Click subtype semantics are provider-defined.',
    sourceField: 'clicks',
    unit: MetricUnit.COUNT,
  },
  {
    provider: IntegrationProvider.FACEBOOK_ADS,
    code: 'ADS_SPEND',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'Facebook ad spend',
    description:
      'Paid Facebook ad spend reported in the connected ad account currency.',
    sourceField: 'spend',
    unit: MetricUnit.CURRENCY,
  },
  {
    provider: IntegrationProvider.INSTAGRAM_ADS,
    code: 'ADS_IMPRESSIONS',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'Instagram ad impressions',
    description:
      'Paid Instagram ad impressions reported by the Meta advertising API. This is not organic Instagram reach or views.',
    sourceField: 'impressions',
    unit: MetricUnit.COUNT,
  },
  {
    provider: IntegrationProvider.INSTAGRAM_ADS,
    code: 'ADS_CLICKS',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'Instagram ad clicks',
    description:
      'Paid Instagram ad clicks reported by the Meta advertising API. Click subtype semantics are provider-defined.',
    sourceField: 'clicks',
    unit: MetricUnit.COUNT,
  },
  {
    provider: IntegrationProvider.INSTAGRAM_ADS,
    code: 'ADS_SPEND',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'Instagram ad spend',
    description:
      'Paid Instagram ad spend reported in the connected ad account currency.',
    sourceField: 'spend',
    unit: MetricUnit.CURRENCY,
  },
  {
    provider: IntegrationProvider.LINKEDIN_ADS,
    code: 'ADS_IMPRESSIONS',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'LinkedIn ad impressions',
    description:
      'Paid LinkedIn ad impressions reported by the LinkedIn advertising API.',
    sourceField: 'impressions',
    unit: MetricUnit.COUNT,
    retentionDays: 364,
  },
  {
    provider: IntegrationProvider.LINKEDIN_ADS,
    code: 'ADS_CLICKS',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'LinkedIn ad clicks',
    description:
      'Paid LinkedIn ad clicks reported by the LinkedIn advertising API.',
    sourceField: 'clicks',
    unit: MetricUnit.COUNT,
    retentionDays: 364,
  },
  {
    provider: IntegrationProvider.LINKEDIN_ADS,
    code: 'ADS_SPEND',
    scope: AccountAnalyticsScope.ACCOUNT,
    name: 'LinkedIn ad spend',
    description:
      'Paid LinkedIn ad spend reported in the connected ad account currency.',
    sourceField: 'costInLocalCurrency',
    unit: MetricUnit.CURRENCY,
    retentionDays: 364,
  },
  ...providerMetrics(
    IntegrationProvider.INSTAGRAM_ORGANIC,
    AccountAnalyticsScope.ACCOUNT,
    365,
    [
      [
        'AUDIENCE_SIZE',
        'Followers',
        'followers_count',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'MEDIA_VIEWS',
        'Views',
        'views',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ACCOUNTS_REACHED',
        'Accounts reached',
        'reach',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'CONTENT_INTERACTIONS',
        'Content interactions',
        'total_interactions',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.INSTAGRAM_ORGANIC,
    AccountAnalyticsScope.CONTENT,
    90,
    [
      [
        'VIEWS',
        'Content views',
        'views',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'REACH',
        'Content reach',
        'reach',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'INTERACTIONS',
        'Content interactions',
        'total_interactions',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.FACEBOOK_ORGANIC,
    AccountAnalyticsScope.ACCOUNT,
    365,
    [
      [
        'AUDIENCE_SIZE',
        'Followers',
        'followers_count',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'PAGE_VISITS',
        'Page visits',
        'page_views_total',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_MEDIA_VIEWS',
        'Organic media views',
        'page_media_view:is_from_ads=false',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.FACEBOOK_ORGANIC,
    AccountAnalyticsScope.CONTENT,
    90,
    [
      [
        'ORGANIC_VIEWS',
        'Organic content views',
        'post_media_view:is_from_ads=false',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.LINKEDIN_ORGANIC,
    AccountAnalyticsScope.ACCOUNT,
    364,
    [
      [
        'PAGE_VIEWS',
        'Page views',
        'allPageViews.pageViews',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_NEW_FOLLOWERS',
        'New organic followers',
        'followerGains.organicFollowerGain',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_POST_IMPRESSIONS',
        'Organic post impressions',
        'totalShareStatistics.impressionCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_UNIQUE_IMPRESSIONS',
        'Organic unique impressions',
        'totalShareStatistics.uniqueImpressionsCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_POST_CLICKS',
        'Organic post clicks',
        'totalShareStatistics.clickCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_POST_LIKES',
        'Organic post likes',
        'totalShareStatistics.likeCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_POST_COMMENTS',
        'Organic post comments',
        'totalShareStatistics.commentCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ORGANIC_POST_SHARES',
        'Organic post shares',
        'totalShareStatistics.shareCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.LINKEDIN_ORGANIC,
    AccountAnalyticsScope.CONTENT,
    42,
    [
      [
        'ORGANIC_POST_IMPRESSIONS',
        'Organic post impressions',
        'totalShareStatistics.impressionCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'ORGANIC_UNIQUE_IMPRESSIONS',
        'Organic unique impressions',
        'totalShareStatistics.uniqueImpressionsCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'ORGANIC_POST_CLICKS',
        'Organic post clicks',
        'totalShareStatistics.clickCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'ORGANIC_POST_LIKES',
        'Organic post likes',
        'totalShareStatistics.likeCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'ORGANIC_POST_COMMENTS',
        'Organic post comments',
        'totalShareStatistics.commentCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'ORGANIC_POST_SHARES',
        'Organic post shares',
        'totalShareStatistics.shareCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.YOUTUBE_ANALYTICS,
    AccountAnalyticsScope.ACCOUNT,
    undefined,
    [
      [
        'AUDIENCE_SIZE',
        'Subscribers',
        'statistics.subscriberCount',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'VIEWS',
        'Video views',
        'views',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'WATCH_TIME_MINUTES',
        'Watch time (minutes)',
        'estimatedMinutesWatched',
        MetricUnit.DECIMAL,
        AggregationStrategy.SUM,
      ],
      [
        'SUBSCRIBERS_GAINED',
        'Subscribers gained',
        'subscribersGained',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'SUBSCRIBERS_LOST',
        'Subscribers lost',
        'subscribersLost',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      ['LIKES', 'Likes', 'likes', MetricUnit.COUNT, AggregationStrategy.SUM],
      [
        'COMMENTS',
        'Comments',
        'comments',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      ['SHARES', 'Shares', 'shares', MetricUnit.COUNT, AggregationStrategy.SUM],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.YOUTUBE_ANALYTICS,
    AccountAnalyticsScope.CONTENT,
    undefined,
    [
      [
        'VIEWS',
        'Video views',
        'views',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      ['LIKES', 'Likes', 'likes', MetricUnit.COUNT, AggregationStrategy.LAST],
      [
        'COMMENTS',
        'Comments',
        'comments',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
      [
        'SHARES',
        'Shares',
        'shares',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
    ],
  ),
  // Google Analytics 4 website metrics (kpi-catalog section 6, KQ-002).
  // Daily users are summed for period totals and labelled "Aggregated".
  ...providerMetrics(
    IntegrationProvider.GOOGLE_ANALYTICS,
    AccountAnalyticsScope.ACCOUNT,
    undefined,
    [
      [
        'USERS',
        'Aggregated users',
        'activeUsers',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'NEW_USERS',
        'Aggregated new users',
        'newUsers',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'SESSIONS',
        'Sessions',
        'sessions',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'ENGAGED_SESSIONS',
        'Engaged sessions',
        'engagedSessions',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'PAGE_VIEWS',
        'Page views',
        'screenPageViews',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'EVENT_COUNT',
        'Event count',
        'eventCount',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.GOOGLE_ANALYTICS,
    AccountAnalyticsScope.CONTENT,
    undefined,
    [
      [
        'PAGE_VIEWS',
        'Page views',
        'screenPageViews',
        MetricUnit.COUNT,
        AggregationStrategy.LAST,
      ],
    ],
  ),
  ...providerMetrics(
    IntegrationProvider.ZOHO_CAMPAIGNS,
    AccountAnalyticsScope.EMAIL_CAMPAIGN,
    undefined,
    [
      [
        'SENT',
        'Emails sent',
        'emails_sent_count',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'DELIVERED',
        'Emails delivered',
        'delivered_count',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'OPENS',
        'Email opens',
        'opens_count',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'UNIQUE_CLICKS',
        'Unique email clicks',
        'unique_clicks_count',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'OPEN_RATE',
        'Zoho-reported open rate',
        'open_percent',
        MetricUnit.PERCENT,
        AggregationStrategy.WEIGHTED_AVERAGE,
      ],
      [
        'UNIQUE_CLICK_RATE',
        'Zoho-reported unique click rate',
        'unique_clicked_percent',
        MetricUnit.PERCENT,
        AggregationStrategy.WEIGHTED_AVERAGE,
      ],
      [
        'BOUNCES',
        'Bounced emails',
        'bounces_count',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
      [
        'UNSUBSCRIBES',
        'Unsubscribes',
        'unsub_count',
        MetricUnit.COUNT,
        AggregationStrategy.SUM,
      ],
    ],
  ).map((definition) =>
    definition.aggregationStrategy === AggregationStrategy.WEIGHTED_AVERAGE
      ? { ...definition, weightingMetricCode: 'DELIVERED' }
      : definition,
  ),
] as const;

async function main() {
  for (const [code, name] of [
    ['ADMIN', 'Administrator'],
    ['MARKETING_OFFICER', 'Marketing Officer'],
    ['MANAGEMENT', 'Management'],
  ] as const)
    await prisma.role.upsert({
      where: { code },
      update: { name },
      create: { code, name },
    });
  const channelIds = new Map<string, string>();
  for (const [code, name] of channels) {
    const channel = await prisma.marketingChannel.upsert({
      where: { code },
      update: { name },
      create: { code, name },
    });
    channelIds.set(code, channel.id);
  }
  for (const [channelCode, code, name] of platforms)
    await prisma.platform.upsert({
      where: {
        channelId_code: { channelId: channelIds.get(channelCode)!, code },
      },
      update: { name },
      create: { channelId: channelIds.get(channelCode)!, code, name },
    });
  const legacyMailchimp = await prisma.platform.findFirst({
    where: { code: 'MAILCHIMP' },
    include: { campaignPlatforms: { select: { id: true }, take: 1 } },
  });
  if (legacyMailchimp && legacyMailchimp.campaignPlatforms.length === 0)
    await prisma.platform.update({
      where: { id: legacyMailchimp.id },
      data: {
        active: false,
        archivedAt: legacyMailchimp.archivedAt ?? new Date(),
      },
    });
  for (const [
    code,
    name,
    kind,
    unit,
    aggregationStrategy,
    applicableChannels,
  ] of metrics) {
    const metric = await prisma.metricDefinition.upsert({
      where: { code },
      update: { name, kind, unit, aggregationStrategy },
      create: { code, name, kind, unit, aggregationStrategy },
    });
    for (const channelCode of applicableChannels)
      await prisma.channelMetric.upsert({
        where: {
          channelId_metricDefinitionId: {
            channelId: channelIds.get(channelCode)!,
            metricDefinitionId: metric.id,
          },
        },
        update: { inputEnabled: kind === MetricKind.RAW },
        create: {
          channelId: channelIds.get(channelCode)!,
          metricDefinitionId: metric.id,
          inputEnabled: kind === MetricKind.RAW,
        },
      });
  }
  for (const [code, name, kind] of metrics) {
    if (kind !== MetricKind.DERIVED) continue;
    const metric = await prisma.metricDefinition.findUniqueOrThrow({
      where: { code },
    });
    await prisma.kpiDefinition.upsert({
      where: { metricDefinitionId: metric.id },
      update: { name, active: true },
      create: {
        metricDefinitionId: metric.id,
        name,
        description: `Approved derived KPI: ${name}`,
      },
    });
  }
  for (const definition of accountMetricDefinitions)
    await prisma.integrationMetricDefinition.upsert({
      where: {
        provider_code_scope_definitionVersion: {
          provider: definition.provider,
          code: definition.code,
          scope: definition.scope,
          definitionVersion: 1,
        },
      },
      update: {
        name: definition.name,
        description: definition.description,
        sourceField: definition.sourceField,
        scope: definition.scope,
        unit: definition.unit,
        aggregationStrategy:
          definition.aggregationStrategy ?? AggregationStrategy.SUM,
        weightingMetricCode: definition.weightingMetricCode ?? null,
        nonNegative: definition.nonNegative ?? true,
        retentionDays: definition.retentionDays ?? null,
        active: true,
      },
      create: {
        ...definition,
        definitionVersion: 1,
        aggregationStrategy:
          definition.aggregationStrategy ?? AggregationStrategy.SUM,
      },
    });
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (
    process.env.NODE_ENV === 'production' &&
    Boolean(email) !== Boolean(password)
  )
    throw new Error(
      'Set both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD for first-time production initialization.',
    );
  if (email && password) {
    const role = await prisma.role.findUniqueOrThrow({
      where: { code: 'ADMIN' },
    });
    const existingAdmin =
      process.env.NODE_ENV === 'production'
        ? Boolean(
            await prisma.user.findFirst({
              where: { roleId: role.id },
              select: { id: true },
            }),
          )
        : false;
    const action = getAdminSeedAction({
      production: process.env.NODE_ENV === 'production',
      administratorExists: existingAdmin,
      credentialsConfigured: true,
    });
    if (action !== 'skip') {
      const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
      });
      if (action === 'create') {
        await prisma.user.create({
          data: {
            name: 'Local Administrator',
            email,
            roleId: role.id,
            passwordHash,
          },
        });
      } else {
        await prisma.user.upsert({
          where: { email },
          update: { active: true, roleId: role.id, passwordHash },
          create: {
            name: 'Local Administrator',
            email,
            roleId: role.id,
            passwordHash,
          },
        });
      }
    }
  }
}

main().finally(() => prisma.$disconnect());
