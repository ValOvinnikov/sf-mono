import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_MODEL_CONTEXT,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockContentProblem,
  mockLookupProblem,
} from '@platform/testing/content-editor/problem-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { RULE_LEVEL } from '@shinefold/config/constants';
import {
  MODULES_FIELD,
  validateContentDocument,
} from '@shinefold/config/content-model';
import { errorResult, okResult } from '@shinefold/utils';

import { lookupProblems } from './lookup-problems';
import { runPublishChecks } from './run-publish-checks';

vi.mock('./lookup-problems', () => ({ lookupProblems: vi.fn() }));
vi.mock('@platform/utils/env/env');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/config/content-model', async (importOriginal) => ({
  ...(await importOriginal()),
  validateContentDocument: vi.fn(),
}));

const MOCK_SCOPE = {
  tenantId: MOCK_TENANT_ID,
  documentId: MOCK_CONTENT_DOCUMENT_ID,
  context: MOCK_CONTENT_MODEL_CONTEXT,
};
const MOCK_SECTION_PREFIX = [MODULES_FIELD, { _key: MOCK_CONTENT_DOCUMENT_ID }];
const MOCK_WARNING = mockLookupProblem([], RULE_LEVEL.WARNING);
const MOCK_ERROR = mockLookupProblem([]);
const MOCK_RULE_ERROR = mockContentProblem([MODULES_FIELD]);

const check = (prefix?: typeof MOCK_SECTION_PREFIX) =>
  runPublishChecks(MOCK_SCOPE, [
    { draft: mockPostDocument(), published: undefined, prefix },
  ]);

describe(runPublishChecks, () => {
  beforeEach(() => {
    vi.mocked(lookupProblems).mockResolvedValue([]);
    vi.mocked(validateContentDocument).mockReturnValue([]);
  });

  describe('with a lookup warning', () => {
    beforeEach(() => {
      vi.mocked(lookupProblems).mockResolvedValueOnce([MOCK_WARNING]);
    });

    it('lets it through', async () => {
      await expect(check()).resolves.toEqual(okResult([MOCK_WARNING]));
    });

    it('places a section’s problems under its place on the page', async () => {
      await expect(check(MOCK_SECTION_PREFIX)).resolves.toEqual(
        okResult([{ ...MOCK_WARNING, path: MOCK_SECTION_PREFIX }]),
      );
    });
  });

  it('refuses with every problem when one is an error', async () => {
    vi.mocked(validateContentDocument).mockReturnValueOnce([MOCK_RULE_ERROR]);
    vi.mocked(lookupProblems).mockResolvedValueOnce([MOCK_ERROR, MOCK_WARNING]);

    await expect(check()).resolves.toEqual(
      errorResult({
        outcome: ACTION_OUTCOME.INVALID,
        problems: [MOCK_RULE_ERROR, MOCK_ERROR, MOCK_WARNING],
      }),
    );
  });

  it('logs a failed check and refuses as a check failure', async () => {
    vi.mocked(lookupProblems).mockRejectedValueOnce(new Error());

    await expect(check()).resolves.toEqual(
      errorResult({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
        hasCheckFailed: true,
      }),
    );
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.PUBLISH_CHECK_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
      }),
    );
  });
});
