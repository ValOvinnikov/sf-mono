import {
  MOCK_CONTENT_MODEL_CONTEXT,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import {
  CONTENT_LOOKUP_RULE,
  LANDING_PAGE_MAX_DEPTH,
  LANDING_PARENT_CASE,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import { SLUG_FIELD } from '@shinefold/config/content-model/fields';
import { queries } from '@shinefold/db';

import { lookupProblems } from './lookup-problems';

vi.mock('@shinefold/db', async () => {
  const { CONTENT_LOOKUP_RULE: CODES } =
    await import('@shinefold/config/constants');
  const { mapToObj } = await import('remeda');

  return {
    queries: {
      contentRules: {
        contentRuleCheckByCode: mapToObj(Object.values(CODES), (code) => [
          code,
          vi.fn(),
        ]),
      },
    },
  };
});

const checks = vi.mocked(queries.contentRules.contentRuleCheckByCode);
const MOCK_SLUG_PROBLEM = {
  path: [SLUG_FIELD],
  code: CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE,
  params: {},
};

describe(lookupProblems, () => {
  beforeEach(() => {
    Object.values(checks).forEach((check) => check.mockResolvedValue([]));
  });

  it('runs the type’s lookups with the tenant and its languages', async () => {
    const post = mockPostDocument();

    await lookupProblems(MOCK_TENANT_ID, MOCK_CONTENT_MODEL_CONTEXT, post);

    expect(
      checks[CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE],
    ).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      post,
      MOCK_CONTENT_MODEL_CONTEXT.defaultLanguage,
      MOCK_CONTENT_MODEL_CONTEXT.liveLanguages,
    );
    expect(checks[CONTENT_LOOKUP_RULE.TERM_HAS_PAGE]).not.toHaveBeenCalled();
  });

  it('gives each problem the level its type sets', async () => {
    checks[CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE].mockResolvedValueOnce([
      MOCK_SLUG_PROBLEM,
    ]);

    await expect(
      lookupProblems(
        MOCK_TENANT_ID,
        MOCK_CONTENT_MODEL_CONTEXT,
        mockPostDocument(),
      ),
    ).resolves.toEqual([{ ...MOCK_SLUG_PROBLEM, level: RULE_LEVEL.ERROR }]);
  });

  it('adds the nesting limit to a parent problem', async () => {
    checks[CONTENT_LOOKUP_RULE.LANDING_PARENT].mockResolvedValueOnce([
      {
        path: [],
        code: CONTENT_LOOKUP_RULE.LANDING_PARENT,
        params: { case: LANDING_PARENT_CASE.DEPTH },
      },
    ]);

    await expect(
      lookupProblems(
        MOCK_TENANT_ID,
        MOCK_CONTENT_MODEL_CONTEXT,
        mockLandingPageDocument(),
      ),
    ).resolves.toEqual([
      expect.objectContaining({
        params: {
          max: LANDING_PAGE_MAX_DEPTH,
          case: LANDING_PARENT_CASE.DEPTH,
        },
      }),
    ]);
  });

  it('throws a failed lookup to the caller', async () => {
    const error = new Error();
    checks[CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE].mockRejectedValueOnce(
      error,
    );

    await expect(
      lookupProblems(
        MOCK_TENANT_ID,
        MOCK_CONTENT_MODEL_CONTEXT,
        mockPostDocument(),
      ),
    ).rejects.toBe(error);
  });
});
