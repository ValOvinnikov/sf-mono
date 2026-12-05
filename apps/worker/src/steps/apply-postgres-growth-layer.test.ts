import {
  buildGrowthLayer,
  STARTER_DOCUMENT_IDS,
  type TStarterSiteType,
} from '@shinefold/config';
import { LOCALE_ISO_CODES, SITE_TYPE } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  listPlaceholderAssets,
  PLACEHOLDER_ASSET_IDS,
} from '@shinefold/db/queries/content-assets/starter-placeholder-assets';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents';
import { freezeClock, MOCK_NOW } from '@worker/testing/clock/frozen-clock';
import { mockContentDocumentEntry } from '@worker/testing/content-store/fixtures';
import { MOCK_DB_DOWN } from '@worker/testing/outage/fixtures';
import {
  MOCK_OWNER_DOCUMENT_ID,
  mockKeyedReference,
} from '@worker/testing/sample-content/fixtures';
import { MOCK_TENANT_ID } from '@worker/testing/tenant/fixtures';
import {
  buildLedgerEntry,
  buildMigrationLedger,
  GROWTH_LAYER_LEDGER_ENTRY_ID,
  MIGRATION_LEDGER_ID,
} from '@worker/utils/migration-ledger/migration-ledger';
import type { TApplyPostgresGrowthLayerDeps } from '@worker/utils/step-deps/step-deps';
import type { Mock } from 'vitest';

import { applyPostgresGrowthLayer } from './apply-postgres-growth-layer';

const ids = STARTER_DOCUMENT_IDS;
const MOCK_FREE_MODULES = [mockKeyedReference(ids.PORTFOLIO_INTRO)];
const MOCK_PORTFOLIO_LAYER = buildGrowthLayer({
  siteType: SITE_TYPE.PORTFOLIO,
  locale: LOCALE_ISO_CODES.EN,
  placeholderImages: PLACEHOLDER_ASSET_IDS,
});
const MOCK_LAYER_DOCUMENTS = MOCK_PORTFOLIO_LAYER?.documents ?? [];
const MOCK_GROWTH_SLOTS =
  MOCK_PORTFOLIO_LAYER?.homeSlots.map(({ slot }) => slot) ?? [];
const MOCK_HOME_TEMPLATE_ENTRY = mockContentDocumentEntry({
  _id: ids.HOME_TEMPLATE,
  _type: 'template_home',
  modules: MOCK_FREE_MODULES,
});
const MOCK_SLOTTED_MODULES = [...MOCK_FREE_MODULES, ...MOCK_GROWTH_SLOTS];
const MOCK_OTHER_ENTRY = buildLedgerEntry(
  'other-migration',
  MOCK_NOW.toISOString(),
);
const MOCK_OPEN_LEDGER_ENTRY = mockContentDocumentEntry(
  buildMigrationLedger([MOCK_OTHER_ENTRY]),
);

describe(applyPostgresGrowthLayer, () => {
  let deps: {
    [K in keyof TApplyPostgresGrowthLayerDeps]: Mock<
      TApplyPostgresGrowthLayerDeps[K]
    >;
  };

  function storeHolds(
    stored: {
      homeTemplate?: TMaybeUndefined<TContentDocumentEntry>;
      ledger?: TMaybeUndefined<TContentDocumentEntry>;
    } = {},
  ) {
    const { homeTemplate, ledger } = {
      homeTemplate: MOCK_HOME_TEMPLATE_ENTRY,
      ledger: MOCK_OPEN_LEDGER_ENTRY,
      ...stored,
    };
    deps.getDocument.mockImplementation((_tenantId, id) =>
      Promise.resolve(id === ids.HOME_TEMPLATE ? homeTemplate : ledger),
    );
  }

  function applyFor(siteType: TStarterSiteType = SITE_TYPE.PORTFOLIO) {
    return applyPostgresGrowthLayer(
      { tenantId: MOCK_TENANT_ID, siteType, locale: LOCALE_ISO_CODES.EN },
      deps,
    );
  }

  function createdDocuments(): TContentDocument[] {
    return deps.createDocumentIfMissing.mock.calls.map(
      ([, document]) => document,
    );
  }

  function replacedDocument(id: string) {
    return deps.replaceDocumentAtRevision.mock.calls.find(
      ([, document]) => document._id === id,
    );
  }

  beforeEach(() => {
    freezeClock();
    deps = {
      getDocument: vi.fn(),
      createDocumentIfMissing: vi.fn().mockResolvedValue(true),
      replaceDocumentAtRevision: vi.fn().mockResolvedValue(true),
      createAssetIfMissing: vi.fn().mockResolvedValue(true),
      raiseContentVersion: vi.fn().mockResolvedValue(1),
    };
    storeHolds();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('for a tenant without the layer', () => {
    beforeEach(async () => {
      await applyFor();
    });

    it.each([ids.HOME_TEMPLATE, MIGRATION_LEDGER_ID])(
      'reads the published %s',
      (id) => {
        expect(deps.getDocument).toHaveBeenCalledWith(
          MOCK_TENANT_ID,
          id,
          CONTENT_COPY.PUBLISHED,
        );
      },
    );

    it('records each placeholder image as an asset of the tenant', () => {
      expect(deps.createAssetIfMissing.mock.calls).toEqual(
        listPlaceholderAssets().map((asset) => [MOCK_TENANT_ID, asset]),
      );
    });

    it("creates the layer's documents if missing", () => {
      expect(createdDocuments()).toEqual(
        expect.arrayContaining(MOCK_LAYER_DOCUMENTS),
      );
    });

    it('adds the home sections after the starter ones in the home template', () => {
      expect(replacedDocument(ids.HOME_TEMPLATE)).toEqual([
        MOCK_TENANT_ID,
        {
          ...MOCK_HOME_TEMPLATE_ENTRY.document,
          modules: MOCK_SLOTTED_MODULES,
        },
        MOCK_HOME_TEMPLATE_ENTRY.revision,
      ]);
    });

    it('writes no home page', () => {
      expect(
        deps.replaceDocumentAtRevision.mock.calls.map(
          ([, document]) => document._type,
        ),
      ).not.toContain('page_home');
    });

    it('appends the layer to the ledger at the revision it read', () => {
      expect(replacedDocument(MIGRATION_LEDGER_ID)).toEqual([
        MOCK_TENANT_ID,
        buildMigrationLedger([
          MOCK_OTHER_ENTRY,
          buildLedgerEntry(
            GROWTH_LAYER_LEDGER_ENTRY_ID,
            MOCK_NOW.toISOString(),
          ),
        ]),
        MOCK_OPEN_LEDGER_ENTRY.revision,
      ]);
    });

    it('raises the content version before recording the layer', () => {
      expect(deps.raiseContentVersion).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
      );
      expect(deps.raiseContentVersion.mock.invocationCallOrder[0]).toBeLessThan(
        deps.replaceDocumentAtRevision.mock.invocationCallOrder.at(-1) ?? 0,
      );
    });
  });

  it('creates the ledger with the layer when the tenant has none', async () => {
    storeHolds({ ledger: undefined });

    await applyFor();

    expect(createdDocuments().at(-1)).toEqual(
      buildMigrationLedger([
        buildLedgerEntry(GROWTH_LAYER_LEDGER_ENTRY_ID, MOCK_NOW.toISOString()),
      ]),
    );
  });

  it('changes nothing when the ledger already records the layer', async () => {
    storeHolds({
      ledger: mockContentDocumentEntry(
        buildMigrationLedger([
          buildLedgerEntry(
            GROWTH_LAYER_LEDGER_ENTRY_ID,
            MOCK_NOW.toISOString(),
          ),
        ]),
      ),
    });

    await applyFor();

    expect(deps.createAssetIfMissing).not.toHaveBeenCalled();
    expect(deps.createDocumentIfMissing).not.toHaveBeenCalled();
    expect(deps.replaceDocumentAtRevision).not.toHaveBeenCalled();
    expect(deps.raiseContentVersion).not.toHaveBeenCalled();
  });

  it('fails unrecorded when the home template changed after it was read', async () => {
    deps.replaceDocumentAtRevision.mockResolvedValueOnce(false);

    await expect(applyFor()).rejects.toThrow();

    expect(replacedDocument(MIGRATION_LEDGER_ID)).toBeUndefined();
    expect(deps.raiseContentVersion).not.toHaveBeenCalled();
  });

  it("keeps the owner's change on the retry after a conflict", async () => {
    const ownerModule = mockKeyedReference(MOCK_OWNER_DOCUMENT_ID);
    const changedHomeTemplate = {
      ...mockContentDocumentEntry({
        ...MOCK_HOME_TEMPLATE_ENTRY.document,
        modules: [...MOCK_FREE_MODULES, ownerModule],
      }),
      revision: MOCK_HOME_TEMPLATE_ENTRY.revision + 1,
    };
    deps.replaceDocumentAtRevision.mockResolvedValueOnce(false);
    await expect(applyFor()).rejects.toThrow();
    storeHolds({ homeTemplate: changedHomeTemplate });

    await applyFor();

    expect(deps.replaceDocumentAtRevision.mock.calls.at(-2)).toEqual([
      MOCK_TENANT_ID,
      {
        ...changedHomeTemplate.document,
        modules: [...MOCK_FREE_MODULES, ...MOCK_GROWTH_SLOTS, ownerModule],
      },
      changedHomeTemplate.revision,
    ]);
  });

  it('adds each home section once when the home template already holds them', async () => {
    storeHolds({
      homeTemplate: mockContentDocumentEntry({
        ...MOCK_HOME_TEMPLATE_ENTRY.document,
        modules: MOCK_SLOTTED_MODULES,
      }),
    });

    await applyFor();

    expect(replacedDocument(ids.HOME_TEMPLATE)).toBeUndefined();
  });

  it('adds no home sections when the tenant has no home template', async () => {
    storeHolds({ homeTemplate: undefined });

    await applyFor();

    expect(deps.replaceDocumentAtRevision.mock.calls).toEqual([
      [MOCK_TENANT_ID, expect.anything(), MOCK_OPEN_LEDGER_ENTRY.revision],
    ]);
  });

  it('fails when the ledger changed after it was read', async () => {
    deps.replaceDocumentAtRevision.mockImplementation((_tenantId, document) =>
      Promise.resolve(document._id !== MIGRATION_LEDGER_ID),
    );

    await expect(applyFor()).rejects.toThrow();
  });

  it('records no layer when a document write fails', async () => {
    deps.createDocumentIfMissing.mockRejectedValueOnce(new Error(MOCK_DB_DOWN));

    await expect(applyFor()).rejects.toThrow(MOCK_DB_DOWN);

    expect(replacedDocument(MIGRATION_LEDGER_ID)).toBeUndefined();
  });

  it('records no assets for a site type whose layer uses no placeholder images', async () => {
    await applyFor(SITE_TYPE.PERSONAL);

    expect(deps.createAssetIfMissing).not.toHaveBeenCalled();
  });

  it('writes nothing for a site type without a layer', async () => {
    await applyFor(SITE_TYPE.BLOG);

    expect(deps.getDocument).not.toHaveBeenCalled();
    expect(deps.createDocumentIfMissing).not.toHaveBeenCalled();
  });
});
