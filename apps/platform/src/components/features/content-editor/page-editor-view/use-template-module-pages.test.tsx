import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { renderHook, waitFor } from '@testing-library/react';

import { NO_TEMPLATE_MODULE_PAGES } from './template-module-pages';
import { useTemplateModulePages } from './use-template-module-pages';

const MOCK_CHOSEN_ID = mockPageId();
const MOCK_OTHER_ID = mockPageId();
const MOCK_SECTION_ID = mockPageId();
const MOCK_CHOSEN_PAGES = {
  moduleUses: { [MOCK_SECTION_ID]: 2 },
  modulePages: {},
};
const MOCK_OTHER_PAGES = {
  moduleUses: { [MOCK_SECTION_ID]: 3 },
  modulePages: {},
};

const load = vi.fn();

const renderPages = (templateId: TMaybeUndefined<string>) =>
  renderHook(({ id, initial }) => useTemplateModulePages(id, initial, load), {
    initialProps: {
      id: templateId,
      initial: { [MOCK_CHOSEN_ID]: MOCK_CHOSEN_PAGES },
    },
  });

describe(useTemplateModulePages, () => {
  it('gives the chosen template’s pages without fetching', () => {
    const { result } = renderPages(MOCK_CHOSEN_ID);

    expect(result.current).toBe(MOCK_CHOSEN_PAGES);
    expect(load).not.toHaveBeenCalled();
  });

  it('gives the server’s refreshed pages for the chosen template', () => {
    const { result, rerender } = renderPages(MOCK_CHOSEN_ID);

    rerender({
      id: MOCK_CHOSEN_ID,
      initial: { [MOCK_CHOSEN_ID]: MOCK_OTHER_PAGES },
    });

    expect(result.current).toBe(MOCK_OTHER_PAGES);
  });

  it('fetches another template’s pages once it is chosen', async () => {
    load.mockResolvedValueOnce(MOCK_OTHER_PAGES);
    const { result, rerender } = renderPages(MOCK_CHOSEN_ID);

    rerender({
      id: MOCK_OTHER_ID,
      initial: { [MOCK_CHOSEN_ID]: MOCK_CHOSEN_PAGES },
    });

    await waitFor(() => expect(result.current).toBe(MOCK_OTHER_PAGES));
    expect(load).toHaveBeenCalledExactlyOnceWith(MOCK_OTHER_ID);
  });

  it('gives no pages while a template’s pages cannot be read', async () => {
    load.mockRejectedValueOnce(new Error());
    const { result } = renderPages(MOCK_OTHER_ID);

    await waitFor(() => expect(load).toHaveBeenCalled());
    expect(result.current).toBe(NO_TEMPLATE_MODULE_PAGES);
  });

  it('gives no pages without a template', () => {
    const { result } = renderPages(undefined);

    expect(result.current).toBe(NO_TEMPLATE_MODULE_PAGES);
    expect(load).not.toHaveBeenCalled();
  });
});
