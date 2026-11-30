import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { encryptCredentials } from './account-crypto.js';
import { ConnectedAccountsService } from './connected-accounts.service.js';

afterEach(() => {
  vi.unstubAllEnvs();
});

const accountAnalytics = {} as never;

function newService(prisma: unknown, providerClient: unknown = {}) {
  return new ConnectedAccountsService(
    prisma as never,
    providerClient as never,
    accountAnalytics,
  );
}

describe('connected account response boundary', () => {
  it('returns account labels and sync status without credentials or internal profile expiry', async () => {
    const service = newService({
      connectedAccount: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'account-id',
            provider: 'INSTAGRAM',
            kind: 'SOCIAL',
            externalAccountId: 'instagram-account-id',
            displayName: 'Example Creator',
            handle: 'example',
            profileUrl: 'https://www.instagram.com/example/',
            profileMetadataExpiresAt: null,
            credentialCiphertext: 'server-only-ciphertext',
            tokenExpiresAt: new Date('2030-01-01T00:00:00.000Z'),
            connectedByUserId: 'internal-user-id',
            active: true,
            connectedAt: new Date('2026-10-01T00:00:00.000Z'),
            lastSyncedAt: null,
            lastSyncErrorCode: null,
            connectedByUser: {
              id: 'internal-user-id',
              name: 'Workspace admin',
            },
          },
        ]),
      },
    });

    const accounts = await service.list();
    expect(accounts).toHaveLength(1);
    expect(accounts[0]).toMatchObject({
      id: 'account-id',
      provider: 'INSTAGRAM',
      displayName: 'Example Creator',
      active: true,
      connectedByUser: { name: 'Workspace admin' },
    });
    expect(JSON.stringify(accounts)).not.toContain('server-only-ciphertext');
    expect(accounts[0]).not.toHaveProperty('tokenExpiresAt');
    expect(accounts[0]).not.toHaveProperty('profileMetadataExpiresAt');
    expect(accounts[0]).not.toHaveProperty('connectedByUserId');
  });
});

describe('Meta annual report ranges', () => {
  const instagram = {
    id: 'ig-account',
    provider: 'INSTAGRAM',
    kind: 'SOCIAL',
    externalAccountId: 'ig-page-id',
    displayName: 'Example Instagram',
    handle: null,
    profileUrl: null,
    profileMetadataExpiresAt: null,
    active: true,
    connectedAt: new Date('2026-01-01T00:00:00.000Z'),
    lastSyncedAt: null,
    lastSyncErrorCode: null,
  };

  function createAnalyticsService() {
    return newService({
      connectedAccount: {
        findUnique: vi.fn().mockResolvedValue(instagram),
      },
      connectedAccountAnalyticsRecord: {
        findMany: vi.fn().mockResolvedValue([]),
        findFirst: vi.fn().mockResolvedValue(null),
      },
      connectedAccountSyncJob: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    });
  }

  it('allows exactly 365 inclusive dates and returns the selected report with no saved values', async () => {
    const report = await createAnalyticsService().analytics(
      'ig-account',
      '2025-10-20',
      '2026-10-19',
    );

    expect(report.period).toEqual({ from: '2025-10-20', to: '2026-10-19' });
    expect(report.coverage.requestedDays).toBe(365);
    expect(
      report.metrics.find((metric) => metric.code === 'MEDIA_VIEWS'),
    ).toMatchObject({
      value: null,
      coverage: { status: 'NONE', observedDays: 0, requestedDays: 365 },
    });
  });

  it('rejects 366 inclusive dates with the report-range limit', async () => {
    await expect(
      createAnalyticsService().analytics(
        'ig-account',
        '2025-10-19',
        '2026-10-19',
      ),
    ).rejects.toMatchObject({
      response: { code: 'ACCOUNT_DATE_RANGE_TOO_WIDE' },
    });
  });

  it('validates the current date in the configured reporting timezone', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-19T23:30:00.000Z'));
    vi.stubEnv('REPORTING_TIMEZONE', 'Africa/Lagos');
    try {
      const report = await createAnalyticsService().analytics(
        'ig-account',
        '2026-10-20',
        '2026-10-20',
      );
      expect(report.period).toEqual({ from: '2026-10-20', to: '2026-10-20' });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Google Analytics website report', () => {
  const property = {
    id: 'ga-account',
    provider: 'GOOGLE_ANALYTICS',
    kind: 'SOCIAL',
    externalAccountId: '481147103',
    displayName: 'ibadandigitalacademy.com',
    handle: 'Ibadan Digital Academy',
    profileUrl: null,
    profileMetadataExpiresAt: null,
    active: true,
    connectedAt: new Date('2026-10-01T00:00:00.000Z'),
    lastSyncedAt: null,
    lastSyncErrorCode: null,
  };
  const day = (
    date: string,
    values: Record<string, number>,
  ): {
    recordDate: Date;
    retrievedAt: Date;
    metricValues: Array<{
      value: number;
      metricDefinition: { code: string; aggregationStrategy: string };
    }>;
  } => ({
    recordDate: new Date(`${date}T00:00:00.000Z`),
    retrievedAt: new Date('2026-10-04T08:00:00.000Z'),
    metricValues: Object.entries(values).map(([code, value]) => ({
      value,
      metricDefinition: { code, aggregationStrategy: 'SUM' },
    })),
  });

  it('sums observed days, keeps a real zero day and reports a missing day as partial coverage', async () => {
    const findMany = vi.fn(
      async (query: {
        where: { scope: string; recordDate?: { gte: Date; lte: Date } };
      }) => {
        if (query.where.scope !== 'ACCOUNT') return [];
        // Filter case: only the selected period's records are returned.
        if (
          query.where.recordDate?.gte.toISOString() !==
          '2026-10-01T00:00:00.000Z'
        )
          return [
            day('2026-09-30', { USERS: 99, SESSIONS: 99, PAGE_VIEWS: 99 }),
          ];
        return [
          day('2026-10-01', { USERS: 15, SESSIONS: 16, PAGE_VIEWS: 31 }),
          // A day GA4 reported with no traffic is a real zero, not missing.
          day('2026-10-02', { USERS: 0, SESSIONS: 0, PAGE_VIEWS: 0 }),
          // 2026-10-03 was not reported and stays missing.
        ];
      },
    );
    const service = newService({
      connectedAccount: { findUnique: vi.fn().mockResolvedValue(property) },
      connectedAccountAnalyticsRecord: {
        findMany,
        findFirst: vi.fn().mockResolvedValue(null),
      },
      connectedAccountSyncJob: { findFirst: vi.fn().mockResolvedValue(null) },
    });

    const report = await service.analytics(
      'ga-account',
      '2026-10-01',
      '2026-10-03',
    );

    const metric = (code: string) =>
      report.metrics.find((item) => item.code === code);
    expect(metric('USERS')).toMatchObject({
      label: 'Aggregated users',
      value: 15,
      coverage: { status: 'PARTIAL', observedDays: 2, requestedDays: 3 },
    });
    expect(metric('SESSIONS')).toMatchObject({ value: 16 });
    expect(metric('PAGE_VIEWS')).toMatchObject({ value: 31 });
    // Metrics the provider has not supplied are unavailable, not zero.
    expect(metric('EVENT_COUNT')).toMatchObject({
      value: null,
      coverage: { status: 'NONE', observedDays: 0 },
    });
    expect(report.metrics.map((item) => item.code)).not.toContain(
      'AUDIENCE_SIZE',
    );
  });
});

describe('Meta sync job progress', () => {
  it('does not count a failed section awaiting retry as completed', () => {
    const service = newService({}) as unknown as {
      syncJobSummary(
        job: {
          id: string;
          status: string;
          source: string;
          requestedFrom: Date;
          requestedTo: Date;
          fetchFrom: Date | null;
          fetchTo: Date | null;
          createdAt: Date;
          startedAt: Date | null;
          updatedAt: Date;
          completedAt: Date | null;
          finalErrorCode: string | null;
        },
        chunks: Array<{
          status: string;
          attemptCount: number;
          observationCount: number;
          errorCode: string | null;
          fromDate: Date;
          toDate: Date;
          sequence: number;
        }>,
      ): { completedChunks: number; totalChunks: number };
    };
    const now = new Date('2026-10-20T12:00:00.000Z');
    const summary = service.syncJobSummary(
      {
        id: 'job-id',
        status: 'QUEUED',
        source: 'MANUAL',
        requestedFrom: now,
        requestedTo: now,
        fetchFrom: now,
        fetchTo: now,
        createdAt: now,
        startedAt: now,
        updatedAt: now,
        completedAt: null,
        finalErrorCode: null,
      },
      [
        {
          status: 'SUCCEEDED',
          attemptCount: 1,
          observationCount: 2,
          errorCode: null,
          fromDate: now,
          toDate: now,
          sequence: 0,
        },
        {
          status: 'FAILED',
          attemptCount: 1,
          observationCount: 0,
          errorCode: 'PROVIDER_UNAVAILABLE',
          fromDate: now,
          toDate: now,
          sequence: 1,
        },
      ],
    );

    expect(summary).toMatchObject({ completedChunks: 1, totalChunks: 2 });
  });
});

describe('Zoho email report definitions', () => {
  const inactiveZohoAccount = {
    id: 'zoho-account',
    provider: 'ZOHO_CAMPAIGNS',
    kind: 'EMAIL',
    externalAccountId: 'zoho-us',
    displayName: 'Zoho US',
    handle: null,
    profileUrl: null,
    profileMetadataExpiresAt: null,
    active: false,
    connectedAt: new Date('2026-10-01T00:00:00.000Z'),
    lastSyncedAt: new Date('2026-10-17T00:00:00.000Z'),
    lastSyncErrorCode: null,
  };

  it('reads retained history after disconnect and aggregates with metric definitions', async () => {
    const codes = [
      ['SENT', 'SUM', null],
      ['DELIVERED', 'SUM', null],
      ['OPEN_RATE', 'WEIGHTED_AVERAGE', 'DELIVERED'],
      ['UNIQUE_CLICK_RATE', 'WEIGHTED_AVERAGE', 'DELIVERED'],
    ] as const;
    const metricValues = (values: Record<string, number>) =>
      Object.entries(values).map(([code, value]) => ({
        value,
        metricDefinitionId: code,
        metricDefinition: {
          code,
          aggregationStrategy:
            codes.find((item) => item[0] === code)?.[1] ?? 'SUM',
          weightingMetricCode:
            codes.find((item) => item[0] === code)?.[2] ?? null,
        },
      }));
    const service = newService({
      connectedAccount: {
        findUnique: vi.fn().mockResolvedValue(inactiveZohoAccount),
      },
      connectedAccountAnalyticsRecord: {
        findMany: vi.fn().mockResolvedValue([
          {
            sourceObjectId: 'campaign-1',
            objectTitle: 'Campaign one',
            objectOccurredAt: new Date('2026-10-15T00:00:00.000Z'),
            retrievedAt: new Date('2026-10-17T00:00:00.000Z'),
            metricValues: metricValues({
              SENT: 110,
              DELIVERED: 100,
              OPEN_RATE: 10,
              UNIQUE_CLICK_RATE: 5,
            }),
          },
          {
            sourceObjectId: 'campaign-2',
            objectTitle: 'Campaign two',
            objectOccurredAt: new Date('2026-10-16T00:00:00.000Z'),
            retrievedAt: new Date('2026-10-17T00:00:00.000Z'),
            metricValues: metricValues({
              SENT: 330,
              DELIVERED: 300,
              OPEN_RATE: 20,
              UNIQUE_CLICK_RATE: 8,
            }),
          },
        ]),
      },
    });

    const report = await service.emailReport(
      'zoho-account',
      '2026-10-01',
      '2026-10-17',
    );

    expect(report.account.active).toBe(false);
    expect(report.totals).toMatchObject({
      SENT: 440,
      DELIVERED: 400,
      OPEN_RATE: 17.5,
      UNIQUE_CLICK_RATE: 7.25,
    });
    expect(report.campaigns.map((campaign) => campaign.metricValues)).toEqual([
      { SENT: 110, DELIVERED: 100, OPEN_RATE: 10, UNIQUE_CLICK_RATE: 5 },
      { SENT: 330, DELIVERED: 300, OPEN_RATE: 20, UNIQUE_CLICK_RATE: 8 },
    ]);
  });
});

describe('connected account disconnect and data deletion', () => {
  const encryptionKey = Buffer.alloc(32, 7).toString('base64');

  function createDisconnectService(
    provider: 'YOUTUBE' | 'GOOGLE_ANALYTICS' | 'ZOHO_CAMPAIGNS' | 'INSTAGRAM',
    credentials: { accessToken: string; refreshToken?: string },
    relatedAccounts: Array<{
      credentialCiphertext: string | null;
      provider?: string;
    }> = [],
    credentialCiphertext?: string,
  ) {
    vi.stubEnv('INTEGRATION_TOKEN_ENCRYPTION_KEY', encryptionKey);
    const account = {
      id: 'connected-account-id',
      provider,
      active: true,
      credentialCiphertext:
        credentialCiphertext ?? encryptCredentials(credentials),
    };
    const auditCreate = vi.fn();
    const accountUpdate = vi.fn();
    const prisma = {
      connectedAccount: {
        findUnique: vi.fn().mockResolvedValue(account),
        findMany: vi.fn().mockResolvedValue(relatedAccounts),
      },
      $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          auditLog: { create: auditCreate },
          connectedAccount: { update: accountUpdate },
        }),
      ),
    };
    const providerClient = {
      revokeCredentials: vi.fn().mockResolvedValue('revoked'),
    };
    return {
      service: newService(prisma, providerClient),
      prisma,
      providerClient,
      auditCreate,
      accountUpdate,
    };
  }

  it('revokes supported credentials and retains analytics when disconnecting', async () => {
    const { service, providerClient, auditCreate, accountUpdate } =
      createDisconnectService('YOUTUBE', {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });

    const result = await service.disconnect('connected-account-id', 'actor-id');

    expect(providerClient.revokeCredentials).toHaveBeenCalledWith('YOUTUBE', {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    expect(result).toMatchObject({
      disconnected: true,
      historicalAnalyticsRetained: true,
      providerAccessRevocation: 'revoked',
    });
    expect(auditCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'CONNECTED_ACCOUNT_DISCONNECTED',
          metadata: {
            provider: 'YOUTUBE',
            providerAccessRevocation: 'revoked',
            historicalAnalyticsRetained: true,
          },
        }),
      }),
    );
    expect(accountUpdate).toHaveBeenCalledWith({
      where: { id: 'connected-account-id' },
      data: { active: false, credentialCiphertext: null, tokenExpiresAt: null },
    });
  });

  it('does not revoke a provider grant while another active account uses it', async () => {
    vi.stubEnv('INTEGRATION_TOKEN_ENCRYPTION_KEY', encryptionKey);
    const { service, providerClient } = createDisconnectService(
      'YOUTUBE',
      { accessToken: 'access-token-1', refreshToken: 'shared-refresh-token' },
      [
        {
          credentialCiphertext: encryptCredentials({
            accessToken: 'access-token-2',
            refreshToken: 'shared-refresh-token',
          }),
        },
      ],
    );
    const result = await service.disconnect('connected-account-id', 'actor-id');
    expect(providerClient.revokeCredentials).not.toHaveBeenCalled();
    expect(result.providerAccessRevocation).toBe('still_in_use');
  });

  it('keeps a shared Google grant when YouTube is still connected and Google Analytics is disconnected', async () => {
    vi.stubEnv('INTEGRATION_TOKEN_ENCRYPTION_KEY', encryptionKey);
    const { service, prisma, providerClient } = createDisconnectService(
      'GOOGLE_ANALYTICS',
      { accessToken: 'ga-access', refreshToken: 'ga-refresh' },
      [
        {
          provider: 'YOUTUBE',
          credentialCiphertext: encryptCredentials({
            accessToken: 'yt-access',
            refreshToken: 'yt-refresh',
          }),
        },
      ],
    );

    const result = await service.disconnect('connected-account-id', 'actor-id');

    // Google revokes every scope of a user's grant to the app, so revoking the
    // Analytics token could also cut off YouTube for the same Google user.
    expect(prisma.connectedAccount.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          provider: { in: ['YOUTUBE', 'GOOGLE_ANALYTICS'] },
        }),
      }),
    );
    expect(providerClient.revokeCredentials).not.toHaveBeenCalled();
    expect(result.providerAccessRevocation).toBe('still_in_use');
  });

  it('revokes a Google Analytics grant when no other Google account uses the app', async () => {
    const { service, providerClient } = createDisconnectService(
      'GOOGLE_ANALYTICS',
      { accessToken: 'ga-access', refreshToken: 'ga-refresh' },
    );

    const result = await service.disconnect('connected-account-id', 'actor-id');

    expect(providerClient.revokeCredentials).toHaveBeenCalledWith(
      'GOOGLE_ANALYTICS',
      { accessToken: 'ga-access', refreshToken: 'ga-refresh' },
    );
    expect(result.providerAccessRevocation).toBe('revoked');
  });

  it('requires disconnect before explicit data deletion and deletes values before records', async () => {
    const order: string[] = [];
    const prisma = {
      connectedAccount: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'account-id',
          provider: 'INSTAGRAM',
          active: false,
        }),
        delete: vi.fn(async () => {
          order.push('account');
        }),
      },
      connectedAccountAnalyticsRecord: {
        findMany: vi.fn().mockResolvedValue([{ id: 'record-1' }]),
        deleteMany: vi.fn(async () => {
          order.push('records');
        }),
      },
      connectedAccountMetricValue: {
        deleteMany: vi.fn(async () => {
          order.push('values');
        }),
      },
      auditLog: { create: vi.fn() },
      $queryRaw: vi.fn().mockResolvedValue([{ active: false }]),
      $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) =>
        callback(prisma),
      ),
    };
    const service = newService(prisma);
    const result = await service.deleteData('account-id', 'actor-id');
    expect(result).toMatchObject({
      deleted: true,
      historicalAnalyticsDeleted: true,
    });
    expect(order).toEqual(['values', 'records', 'account']);

    prisma.connectedAccount.findUnique.mockResolvedValueOnce({
      id: 'account-id',
      provider: 'INSTAGRAM',
      active: true,
    });
    await expect(
      service.deleteData('account-id', 'actor-id'),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
