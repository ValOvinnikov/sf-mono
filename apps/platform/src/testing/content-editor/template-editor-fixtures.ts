import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';

export const mockTemplatePage = (
  overrides: Partial<TTemplatePage> = {},
): TTemplatePage => {
  const { href, ...pageOverrides } = overrides;
  const page = mockSharedChangePage(pageOverrides);

  return { ...page, href: 'href' in overrides ? href : `/${page.id}` };
};

export const mockTemplatePages = (count: number) =>
  Array.from({ length: count }, () => mockTemplatePage());
