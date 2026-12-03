import { SITE_DETAILS_DOCUMENT_ID } from '@platform/constants/content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { CURRENCY } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { loadSiteCurrency } from './load-site-currency';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: vi.fn() } },
}));

const arrange = (currency: unknown) =>
  vi.mocked(queries.contentDocuments.getContentDocument).mockResolvedValueOnce({
    document: {
      _id: MOCK_CONTENT_DOCUMENT_ID,
      _type: 'settings_site',
      currency,
    },
    revision: MOCK_CONTENT_REVISION,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  });

describe(loadSiteCurrency, () => {
  it('reads the currency the published site details set', async () => {
    arrange(CURRENCY.EUR);

    await expect(loadSiteCurrency(MOCK_TENANT_ID)).resolves.toBe(CURRENCY.EUR);
    expect(queries.contentDocuments.getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      SITE_DETAILS_DOCUMENT_ID,
      CONTENT_COPY.PUBLISHED,
    );
  });

  it('has no currency when the stored one is not a currency', async () => {
    arrange(MOCK_CONTENT_DOCUMENT_ID);

    await expect(loadSiteCurrency(MOCK_TENANT_ID)).resolves.toBeUndefined();
  });

  it('has no currency before the site details are published', async () => {
    vi.mocked(
      queries.contentDocuments.getContentDocument,
    ).mockResolvedValueOnce(undefined);

    await expect(loadSiteCurrency(MOCK_TENANT_ID)).resolves.toBeUndefined();
  });
});
