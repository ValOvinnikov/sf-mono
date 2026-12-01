import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import {
  buildTestRuleDocument,
  buildTestTranslationGroup,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_TEMPLATE_ID,
  MOCK_TEMPLATE_ID,
  toTestReference,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';

import { validateTemplateMatchesDefaultLanguage } from './validate-template-matches-default-language';

vi.mock('@shinefold/db/client');

const { tenant } = useContentRuleTestDb();

function buildTopicPage(fields: Partial<TContentDocument>) {
  return buildTestRuleDocument('page_topic', fields);
}

const defaultPage = buildTopicPage({
  language: MOCK_DEFAULT_LANGUAGE,
  template: toTestReference(MOCK_TEMPLATE_ID),
});

describe(validateTemplateMatchesDefaultLanguage, () => {
  async function check(templateId: TMaybeUndefined<string>) {
    const translation = buildTopicPage({
      language: MOCK_OTHER_LANGUAGE,
      template: templateId ? toTestReference(templateId) : undefined,
    });
    await insertTestPublishedDocuments(tenant().id, [
      defaultPage,
      buildTestTranslationGroup([defaultPage, translation]),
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
