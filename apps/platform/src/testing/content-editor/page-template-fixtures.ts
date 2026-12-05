import type {
  TPageTemplateOption,
  TPageTemplates,
} from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TEMPLATE_LIST_PATH } from '@platform/testing/content-editor/template-list-fixtures';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const pageTemplateFaker = createMockFaker(8995);

export const mockPageTemplateOption = (
  overrides: Partial<TPageTemplateOption> = {},
): TPageTemplateOption => {
  const id = overrides.id ?? mockPageId();

  return {
    id,
    title: pageTemplateFaker.lorem.words(2),
    useCount: 0,
    editHref: contentDocumentHref(MOCK_TEMPLATE_LIST_PATH, id),
    hasHero: false,
    sectionsCard: undefined,
    ...overrides,
  };
};

export const mockPageTemplates = (
  options: readonly TPageTemplateOption[],
): TPageTemplates => ({
  type: PAGE_TEMPLATE_TYPE,
  listPath: MOCK_TEMPLATE_LIST_PATH,
  options,
});
