import type { TGuideBuilderViewProps } from '@platform/components/features/content-editor/guide-builder-view/guide-builder-view';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { COLOR_MODE } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { SECTION_NAVIGATION_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { MOCK_CONTENT_REVISION } from './fixtures';
import { mockGuidePage } from './guide-fixtures';
import { mockLandingPageDocument } from './page-editor-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeRow,
  mockPageTreeTarget,
} from './page-tree-fixtures';

export const guideFaker = createMockFaker(8586);

export const MOCK_CHAPTER_TITLE = guideFaker.lorem.words(2);
export const MOCK_SECOND_CHAPTER_TITLE = guideFaker.lorem.words(3);
export const MOCK_SECOND_PAGE_TITLE = guideFaker.lorem.words(4);
export const MOCK_GUIDE_ID = mockPageId();
const MOCK_CHAPTER_ID = mockPageId();
export const MOCK_PAGE = mockPageTreeRow({
  title: MOCK_SUB_PAGE_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
  parentId: MOCK_CHAPTER_ID,
});
export const MOCK_SECOND_PAGE = mockPageTreeRow({
  title: MOCK_SECOND_PAGE_TITLE,
  parentId: MOCK_CHAPTER_ID,
});
export const MOCK_CHAPTER = mockPageTreeRow({
  id: MOCK_CHAPTER_ID,
  parentId: MOCK_GUIDE_ID,
  title: MOCK_CHAPTER_TITLE,
  children: [MOCK_PAGE, MOCK_SECOND_PAGE],
});
export const MOCK_SECOND_CHAPTER = mockPageTreeRow({
  parentId: MOCK_GUIDE_ID,
  title: MOCK_SECOND_CHAPTER_TITLE,
});
export const MOCK_GUIDE = mockPageTreeRow({
  id: MOCK_GUIDE_ID,
  title: MOCK_GUIDE_PAGE_TITLE,
  isGuide: true,
  address: `/${guideFaker.lorem.slug(1)}`,
  children: [MOCK_CHAPTER, MOCK_SECOND_CHAPTER],
});

export const MOCK_SIDEBAR_TITLE = guideFaker.lorem.words(2);
export const MOCK_TOP_DOCUMENT = mockLandingPageDocument({
  _id: MOCK_GUIDE.id,
  [SECTION_NAVIGATION_FIELD]: true,
});
export const MOCK_PAGE_DOCUMENT = mockLandingPageDocument({
  _id: MOCK_PAGE.id,
});
export const MOCK_SECOND_GUIDE_PAGE = mockGuidePage(
  mockLandingPageDocument({ _id: MOCK_SECOND_PAGE.id }),
);
export const MOCK_PUBLISHED_REVISION = MOCK_CONTENT_REVISION + 5;

export const MOCK_SHOWN_IN_DUTCH = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  shown: LOCALE_ISO_CODES.NL,
};
export const MOCK_SHOWN_IN_ENGLISH = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  shown: LOCALE_ISO_CODES.EN,
};

export const MOCK_GUIDE_VIEW_PROPS: TGuideBuilderViewProps = {
  target: mockPageTreeTarget(),
  guide: MOCK_GUIDE,
  top: mockGuidePage(MOCK_TOP_DOCUMENT),
  chosenPageId: undefined,
  siteColorMode: COLOR_MODE.READER,
  languages: { defaultLanguage: LOCALE_ISO_CODES.EN, shown: undefined },
};

export const MOCK_PASTED_TITLES = guideFaker.helpers.multiple(
  () => guideFaker.lorem.words(2),
  { count: 5 },
);
