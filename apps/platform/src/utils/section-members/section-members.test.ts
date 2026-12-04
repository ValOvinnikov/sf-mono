import {
  MOCK_CTA_MODULE_TYPE,
  mockLandingPageDocument,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { HERO_FIELD, MODULES_FIELD } from '@shinefold/config/content-model';

import { repointSections, sectionMembers } from './section-members';

const MOCK_HERO_ID = mockPageId();
const MOCK_COPY_ID = mockPageId();
const MOCK_SECTION = mockModuleMember(MOCK_CTA_MODULE_TYPE);
const MOCK_OTHER_SECTION = mockModuleMember(MOCK_CTA_MODULE_TYPE);
const MOCK_PAGE = mockLandingPageDocument({
  [HERO_FIELD]: mockReference(MOCK_HERO_ID),
  [MODULES_FIELD]: [MOCK_SECTION, MOCK_OTHER_SECTION],
});

describe(sectionMembers, () => {
  it('lists the hero and each section with the path it sits at', () => {
    expect(sectionMembers(MOCK_PAGE)).toEqual([
      { id: MOCK_HERO_ID, prefix: [HERO_FIELD] },
      {
        id: MOCK_SECTION._ref,
        prefix: [MODULES_FIELD, { _key: MOCK_SECTION._key }],
      },
      {
        id: MOCK_OTHER_SECTION._ref,
        prefix: [MODULES_FIELD, { _key: MOCK_OTHER_SECTION._key }],
      },
    ]);
  });

  it('lists a section placed twice once', () => {
    const page = mockLandingPageDocument({
      [MODULES_FIELD]: [
        MOCK_SECTION,
        { ...MOCK_OTHER_SECTION, _ref: MOCK_SECTION._ref },
      ],
    });

    expect(sectionMembers(page)).toHaveLength(1);
  });
});

describe(repointSections, () => {
  it('points a section at its copy and leaves the others', () => {
    expect(
      repointSections(MOCK_PAGE, {
        [String(MOCK_SECTION._ref)]: MOCK_COPY_ID,
      })[MODULES_FIELD],
    ).toEqual([{ ...MOCK_SECTION, _ref: MOCK_COPY_ID }, MOCK_OTHER_SECTION]);
  });

  it('points the hero at its copy', () => {
    expect(
      repointSections(MOCK_PAGE, { [MOCK_HERO_ID]: MOCK_COPY_ID })[HERO_FIELD],
    ).toEqual(mockReference(MOCK_COPY_ID));
  });

  it('leaves a page without sections as it is', () => {
    const page = mockLandingPageDocument({ [MODULES_FIELD]: undefined });

    expect(repointSections(page, {})).toEqual(page);
  });
});
