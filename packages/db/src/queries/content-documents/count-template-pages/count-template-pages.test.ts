import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { TRANSLATION_METADATA_TYPE } from '@shinefold/db/queries/content-documents/content-document-rows';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestReferrer,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { countTemplatePages } from './count-template-pages';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const TEMPLATE_ID = MOCK_REFERENCED_CONTENT_DOCUMENT_ID;
const UNUSED_TEMPLATE_ID = MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID;

describe(countTemplatePages, () => {
  beforeEach(async () => {
    for (const language of [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL]) {
      await insertTestReferrer(db(), tenant().id, {
        id: crypto.randomUUID(),
        publishedToIds: [TEMPLATE_ID],
        overrides: { language },
      });
    }
    await insertTestReferrer(db(), tenant().id, {
      id: crypto.randomUUID(),
      publishedToIds: [TEMPLATE_ID],
      deletedAt: MOCK_DELETED_AT,
    });
    await insertTestReferrer(db(), tenant().id, {
      id: crypto.randomUUID(),
      publishedToIds: [TEMPLATE_ID],
      overrides: { _type: TRANSLATION_METADATA_TYPE },
    });
  });

  it('counts the live pages referring to each template, in every language', async () => {
    expect(
      await countTemplatePages(
        tenant().id,
        [TEMPLATE_ID, UNUSED_TEMPLATE_ID],
        CONTENT_COPY.PUBLISHED,
      ),
    ).toEqual({ [TEMPLATE_ID]: 2, [UNUSED_TEMPLATE_ID]: 0 });
  });

  it('counts none of another tenant’s pages', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    expect(
      await countTemplatePages(
        otherTenantId,
        [TEMPLATE_ID],
        CONTENT_COPY.DRAFT,
      ),
    ).toEqual({ [TEMPLATE_ID]: 0 });
  });
});
