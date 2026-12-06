import { MOCK_LANDING_TEMPLATE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { loadModuleUses } from './module-uses';

vi.mock('@shinefold/db');

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_MODULE_ID = mockPageId();

const loadUses = (language: TLocaleIsoCode = EN) =>
  loadModuleUses(MOCK_TENANT_ID, MOCK_MODULE_ID, CONTENT_COPY.DRAFT, language);

describe(loadModuleUses, () => {
  beforeEach(() => {
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValue({});
  });

  it('finds no places for a module nothing uses', async () => {
    await expect(loadUses()).resolves.toEqual({ pages: [], templates: [] });
  });

  it('lists a post and its translations once, by the shown language’s title', async () => {
    const translationGroupId = mockPageId();
    const english = mockPageListRow({
      translationGroupId,
      language: EN,
      type: POST_PAGE_TYPE,
    });
    const dutch = mockPageListRow({
      translationGroupId,
      language: NL,
      type: POST_PAGE_TYPE,
    });
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({
      [MOCK_MODULE_ID]: { referrers: [english, dutch], templatePages: [] },
    });

    await expect(loadUses(NL)).resolves.toEqual({
      pages: [{ id: dutch.id, type: dutch.type, title: dutch.title }],
      templates: [],
    });
  });

  it('lists a template apart from the pages built on it', async () => {
    const template = mockPageListRow({ type: MOCK_LANDING_TEMPLATE_TYPE });
    const templatePage = mockPageListRow();
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({
      [MOCK_MODULE_ID]: {
        referrers: [template],
        templatePages: [{ ...templatePage, templateId: template.id }],
      },
    });

    await expect(loadUses()).resolves.toEqual({
      pages: [
        {
          id: templatePage.id,
          type: templatePage.type,
          title: templatePage.title,
        },
      ],
      templates: [
        { id: template.id, type: template.type, title: template.title },
      ],
    });
  });

  it('reads the copy it is asked for', async () => {
    await loadModuleUses(
      MOCK_TENANT_ID,
      MOCK_MODULE_ID,
      CONTENT_COPY.PUBLISHED,
      EN,
    );

    expect(
      queries.contentDocuments.listContentDocumentUses,
    ).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [MOCK_MODULE_ID],
      CONTENT_COPY.PUBLISHED,
      expect.any(Object),
    );
  });
});
