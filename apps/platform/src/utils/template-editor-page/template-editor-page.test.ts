import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { DUTCH_QUERY } from '@platform/testing/content-editor/content-language-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import {
  contentEditorRoutes,
  contentSectionPathOf,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { LOCALE_BCP47_TAGS } from '@shinefold/config/constants';

import {
  templateEditorHeading,
  templatePageLinks,
} from './template-editor-page';

const t = makeEnTranslator('templateEditor');
const sectionPath = contentSectionPathOf(
  contentEditorRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.TEMPLATES),
);
const MOCK_SECTIONLESS_TYPE = 'sectionless';

describe(templateEditorHeading, () => {
  it('marks the document as a template', () => {
    expect(templateEditorHeading(t, PAGE_TEMPLATE_TYPE, 1).badge).toBe(
      t('template'),
    );
  });

  it.each([
    { count: 1, noun: t('kinds.template_landing.one') },
    { count: 3, noun: t('kinds.template_landing.other') },
  ])('counts $count pages using it', ({ count, noun }) => {
    expect(
      templateEditorHeading(t, PAGE_TEMPLATE_TYPE, count).description,
    ).toContain(`${count} ${noun}`);
  });

  it('says no page uses it yet', () => {
    expect(
      templateEditorHeading(t, PAGE_TEMPLATE_TYPE, 0).description,
    ).not.toMatch(/\d/);
  });
});

describe(templatePageLinks, () => {
  it('links a page to its editor in the content language', () => {
    const page = mockSharedChangePage();

    const [link] = templatePageLinks([page], sectionPath, LOCALE_BCP47_TAGS.NL);

    expect(link?.href).toContain(page.id);
    expect(link?.href).toContain(DUTCH_QUERY);
  });

  it('gives no link to a page whose type has no section', () => {
    const page = mockSharedChangePage({ type: MOCK_SECTIONLESS_TYPE });

    const [link] = templatePageLinks([page], sectionPath, undefined);

    expect(link).toEqual({ ...page, href: undefined });
  });
});
