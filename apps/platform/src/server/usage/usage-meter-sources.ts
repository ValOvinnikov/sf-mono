import 'server-only';

import { USAGE_METER, type TUsageMeter } from '@platform/constants/usage';
import type { TGrantProvenance } from '@platform/utils/granted-entitlements/granted-entitlements';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TUsageReading } from '@platform/utils/usage-summary/usage-summary';
import { CAPABILITY, type TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';

import {
  countedMeter,
  readEmailsMeter,
  readLanguagesMeter,
  type TUsageMeterRead,
} from './usage-meter-read';

export type TUsageMeterRow = {
  meter: TUsageMeter;
  reading: TMaybeUndefined<TUsageReading>;
  pausedPostNeeds: TMaybeUndefined<number>;
  isMonthly: boolean;
  href: TMaybeUndefined<string>;
  grant: TMaybeUndefined<TGrantProvenance>;
};

export type TUsageLinks = {
  languages: string;
  team?: string;
  subscribers?: string;
  media?: string;
};

export type TUsageMeterSource = Omit<
  TUsageMeterRow,
  'reading' | 'pausedPostNeeds'
> & {
  read: () => Promise<TUsageMeterRead>;
};

export const meterSources = (
  tenant: TPlatformTenant,
  links: TUsageLinks,
): TUsageMeterSource[] => {
  const { id, entitlements, grantedEntitlements, contentSource } = tenant;
  const {
    takeawaysPerMonth,
    seats,
    capabilities,
    localeLimit,
    mediaStorageBytes,
  } = entitlements;

  return [
    {
      meter: USAGE_METER.TAKEAWAYS,
      isMonthly: true,
      href: undefined,
      grant: undefined,
      read: () =>
        countedMeter(
          queries.takeawayGenerations.countTakeawayGenerationsThisMonth(id),
          takeawaysPerMonth,
        ),
    },
    ...(capabilities.includes(CAPABILITY.NEWSLETTER)
      ? [
          {
            meter: USAGE_METER.EMAILS,
            isMonthly: true,
            href: links.subscribers,
            grant: grantedEntitlements.capabilities[CAPABILITY.NEWSLETTER],
            read: () => readEmailsMeter(tenant),
          },
        ]
      : []),
    ...(seats > 1
      ? [
          {
            meter: USAGE_METER.SEATS,
            isMonthly: false,
            href: links.team,
            grant: undefined,
            read: () =>
              countedMeter(
                queries.membershipInvites.countSeatsInUse(id),
                seats,
              ),
          },
        ]
      : []),
    ...(localeLimit > 1
      ? [
          {
            meter: USAGE_METER.LANGUAGES,
            isMonthly: false,
            href: links.languages,
            grant: grantedEntitlements.localeLimit,
            read: () => readLanguagesMeter(tenant),
          },
        ]
      : []),
    ...(isPostgresContentSource(contentSource)
      ? [
          {
            meter: USAGE_METER.STORAGE,
            isMonthly: false,
            href: links.media,
            grant: undefined,
            read: () =>
              countedMeter(
                queries.contentAssets.sumContentAssetStorageBytes(id),
                mediaStorageBytes,
              ),
          },
        ]
      : []),
  ];
};
