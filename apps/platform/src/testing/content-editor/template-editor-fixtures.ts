import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';

export const mockTemplatePage = (
  overrides: Partial<TTemplatePage> = {},
): TTemplatePage => {
  const page = mockSharedChangePage(overrides);

  return { href: `/${page.id}`, ...page, ...overrides };
};

export const mockTemplatePages = (count: number) =>
  Array.from({ length: count }, () => mockTemplatePage());
