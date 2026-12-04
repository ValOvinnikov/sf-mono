import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  OWNER_ONLY_SECTION,
  OWNER_ONLY_SECTION_TYPES,
} from '@platform/constants/content-permissions';
import { mockModuleUses } from '@platform/testing/content-editor/module-row-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-fixtures';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { contentEditorHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { adminRoutes } from '@platform/utils/routes/routes';

import { ModuleUsedOnCard } from './module-used-on-card';

const t = makeEnTranslator('moduleEditor');
const tList = makeEnTranslator('moduleList');
const [MOCK_TEMPLATE_TYPE = ''] =
  OWNER_ONLY_SECTION_TYPES[OWNER_ONLY_SECTION.TEMPLATES];
const MOCK_PAGE = mockSharedChangePage();
const MOCK_TEMPLATE = mockSharedChangePage({ type: MOCK_TEMPLATE_TYPE });

const setup = customRenderAsync(ModuleUsedOnCard, {
  uses: mockModuleUses(),
  sectionPath: adminRoutes.dashboardContent,
});

describe(`<${ModuleUsedOnCard.name}/>`, () => {
  it('says when no page uses the module yet', async () => {
    await setup();
    const note = screen.getByText(t('notUsedYet'));

    expect(note).toBeVisible();
  });

  it('links each page using the module to its editor', async () => {
    await setup({ uses: mockModuleUses({ pages: [MOCK_PAGE] }) });
    const link = screen.getByRole('link', { name: MOCK_PAGE.title! });

    expect(link).toHaveAttribute(
      'href',
      contentEditorHref(
        adminRoutes.dashboardContent,
        CONTENT_SECTION.PAGES,
        MOCK_PAGE.id,
      ),
    );
  });

  it('names a template using the module', async () => {
    await setup({ uses: mockModuleUses({ templates: [MOCK_TEMPLATE] }) });
    const template = screen.getByText(
      tList('usedOnTemplate', { title: MOCK_TEMPLATE.title! }),
    );

    expect(template).toBeVisible();
  });
});
