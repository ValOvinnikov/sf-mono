import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  mockTranslationGroup,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_TEMPLATE_ID,
  MOCK_TEMPLATE_ID,
  mockReference,
  mockPage,
} from '@shinefold/db/testing/content-rules/fixtures';

import { validateTemplateMatchesDefaultLanguage } from './validate-template-matches-default-language';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

const defaultPage = mockPage('page_topic', {
  language: MOCK_DEFAULT_LANGUAGE,
  template: mockReference(MOCK_TEMPLATE_ID),
});

describe(validateTemplateMatchesDefaultLanguage, () => {
  async function check(templateId: TMaybeUndefined<string>) {
    const translation = mockPage('page_topic', {
      language: MOCK_OTHER_LANGUAGE,
      template: templateId ? mockReference(templateId) : undefined,
    });
    await insertTestPublishedDocuments(tenant().id, [
      defaultPage,
      mockTranslationGroup([defaultPage, translation]),
    ]);

    return validateTemplateMatchesDefaultLanguage(
      tenant().id,
      translation,
      MOCK_DEFAULT_LANGUAGE,
    );
  }

  it('reports a template different from the default-language page’s', async () => {
    expect(await check(MOCK_OTHER_TEMPLATE_ID)).toEqual([
      {
        path: ['template'],
        code: CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE,
        params: { language: MOCK_DEFAULT_LANGUAGE },
      },
    ]);
  });

  it.each([
    ['the same template', MOCK_TEMPLATE_ID],
    ['no template', undefined],
  ])('passes a page with %s', async (_case, templateId) => {
    expect(await check(templateId)).toEqual([]);
  });
});
