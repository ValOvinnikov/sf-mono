import { TENANT_PLAN } from '@shinefold/config/constants';
import type * as TDbConstants from '@shinefold/db/constants';
import { PLAN_COMPARISON_ROW, STORAGE_UNIT } from '@web/constants/pricing';

import { toPlanComparisonRows } from './to-plan-comparison-rows';

const { MOCK_GROWTH_SEATS, MOCK_FREE_STORAGE_MB, MOCK_GROWTH_STORAGE_GB } =
  await vi.hoisted(async () => {
    const { faker } = await import('@faker-js/faker');
    faker.seed(29);
    return {
      MOCK_GROWTH_SEATS: faker.number.int({ min: 4, max: 50 }),
      MOCK_FREE_STORAGE_MB: faker.number.int({ min: 2, max: 1000 }),
      MOCK_GROWTH_STORAGE_GB: faker.number.int({ min: 2, max: 100 }),
    };
  });

vi.mock('@shinefold/db/constants', async (importOriginal) => {
  const actual = await importOriginal<typeof TDbConstants>();
  const { BYTES_PER_GB, BYTES_PER_MB, CAPABILITY, TENANT_PLAN } =
    await import('@shinefold/config/constants');
  return {
    ...actual,
    PLAN_REGISTRY: {
      ...actual.PLAN_REGISTRY,
      [TENANT_PLAN.STARTER]: [
        ...actual.PLAN_REGISTRY[TENANT_PLAN.FREE],
        CAPABILITY.NEWSLETTER,
      ],
    },
    PLAN_ENTITLEMENTS: {
      ...actual.PLAN_ENTITLEMENTS,
      [TENANT_PLAN.FREE]: {
        ...actual.PLAN_ENTITLEMENTS[TENANT_PLAN.FREE],
        mediaStorageBytes: MOCK_FREE_STORAGE_MB * BYTES_PER_MB,
      },
      [TENANT_PLAN.STARTER]: {
        ...actual.PLAN_ENTITLEMENTS[TENANT_PLAN.STARTER],
        modulePacks: actual.PLAN_ENTITLEMENTS[TENANT_PLAN.FREE].modulePacks,
      },
      [TENANT_PLAN.GROWTH]: {
        ...actual.PLAN_ENTITLEMENTS[TENANT_PLAN.GROWTH],
        seats: MOCK_GROWTH_SEATS,
        hasCustomDomain: false,
        mediaStorageBytes: MOCK_GROWTH_STORAGE_GB * BYTES_PER_GB,
      },
    },
  };
});

const valuesOf = (row: string) =>
  toPlanComparisonRows().find((entry) => entry.row === row)?.values;

describe(toPlanComparisonRows, () => {
  it('gives one row per comparison row, in order', () => {
    const rows = toPlanComparisonRows().map(({ row }) => row);

    expect(rows).toStrictEqual(Object.values(PLAN_COMPARISON_ROW));
  });

  it("reads each plan's seats from its entitlements", () => {
    expect(valuesOf(PLAN_COMPARISON_ROW.SEATS)?.[TENANT_PLAN.GROWTH]).toBe(
      MOCK_GROWTH_SEATS,
    );
  });

  it("reads each plan's own-domain entitlement", () => {
    expect(
      valuesOf(PLAN_COMPARISON_ROW.CUSTOM_DOMAIN)?.[TENANT_PLAN.GROWTH],
    ).toBe(false);
  });

  it('gives no newsletter subscribers to a plan without the newsletter', () => {
    expect(
      valuesOf(PLAN_COMPARISON_ROW.NEWSLETTER_SUBSCRIBERS)?.[TENANT_PLAN.FREE],
    ).toBe(false);
  });

  it('counts a capability-gated section type only on a plan with its capability', () => {
    const sectionTypes = valuesOf(PLAN_COMPARISON_ROW.SECTION_TYPES);

    expect(sectionTypes?.[TENANT_PLAN.STARTER]).toBe(
      Number(sectionTypes?.[TENANT_PLAN.FREE]) + 1,
    );
  });

  it.each([
    [TENANT_PLAN.FREE, MOCK_FREE_STORAGE_MB, STORAGE_UNIT.MEGABYTE],
    [TENANT_PLAN.GROWTH, MOCK_GROWTH_STORAGE_GB, STORAGE_UNIT.GIGABYTE],
  ])("gives %s's image storage as %i %s", (plan, amount, unit) => {
    expect(valuesOf(PLAN_COMPARISON_ROW.IMAGE_STORAGE)?.[plan]).toStrictEqual({
      amount,
      unit,
    });
  });
});
