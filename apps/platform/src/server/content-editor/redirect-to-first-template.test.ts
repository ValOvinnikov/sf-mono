import { loadTemplateKinds } from '@platform/server/content-editor/load-template-kinds';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { notFound, redirect } from 'next/navigation';

import { redirectToFirstTemplate } from './redirect-to-first-template';

vi.mock('@platform/server/content-editor/load-template-kinds', () => ({
  loadTemplateKinds: vi.fn(),
}));

const MOCK_TENANT = { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN };
const MOCK_LIST_PATH = `/${mockPageId()}`;
const MOCK_TEMPLATE_ID = mockPageId();

describe(redirectToFirstTemplate, () => {
  it('opens the first kind’s most-used template', async () => {
    vi.mocked(loadTemplateKinds).mockResolvedValueOnce({
      kinds: [
        {
          type: 'template_home',
          templates: [{ id: MOCK_TEMPLATE_ID, title: undefined, useCount: 1 }],
        },
      ],
      pagesOf: () => [],
    });

    await expect(
      redirectToFirstTemplate(MOCK_TENANT, MOCK_LIST_PATH),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);
    expect(redirect).toHaveBeenCalledWith(
      `${MOCK_LIST_PATH}/${MOCK_TEMPLATE_ID}`,
    );
  });

  it('is not found on a site with no templates', async () => {
    vi.mocked(loadTemplateKinds).mockResolvedValueOnce({
      kinds: [],
      pagesOf: () => [],
    });

    await expect(
      redirectToFirstTemplate(MOCK_TENANT, MOCK_LIST_PATH),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(notFound).toHaveBeenCalled();
  });
});
