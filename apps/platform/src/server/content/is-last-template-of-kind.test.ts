import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import { MOCK_LANDING_TEMPLATE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { isLastTemplateOfKind } from './is-last-template-of-kind';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { countContentDocumentsByType: vi.fn() } },
}));

const countByType = vi.mocked(
  queries.contentDocuments.countContentDocumentsByType,
);

describe(isLastTemplateOfKind, () => {
  it.each([
    { case: 'the only one', count: 1, expected: true },
    { case: 'one of two', count: 2, expected: false },
  ])(
    'counts a template as last when it is $case',
    async ({ count, expected }) => {
      countByType.mockResolvedValueOnce({
        [MOCK_LANDING_TEMPLATE_TYPE]: count,
      });

      await expect(
        isLastTemplateOfKind(MOCK_TENANT_ID, MOCK_LANDING_TEMPLATE_TYPE),
      ).resolves.toBe(expected);
      expect(countByType).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, [
        MOCK_LANDING_TEMPLATE_TYPE,
      ]);
    },
  );

  it.each([MOCK_LINK_TYPE_NAME, undefined])(
    'never counts a document that is not a template (%s)',
    async (type) => {
      await expect(isLastTemplateOfKind(MOCK_TENANT_ID, type)).resolves.toBe(
        false,
      );
      expect(countByType).not.toHaveBeenCalled();
    },
  );
});
