import {
  FOOTER_TYPE,
  NAVIGATION_TYPE,
  REDIRECT_TYPE,
  SITE_DETAILS_TYPE,
} from '@platform/constants/content-editor';
import {
  CONTENT_ACTION,
  OWNER_ONLY_SECTION,
  type TContentAction,
} from '@platform/constants/content-permissions';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import {
  mockEditorViewer,
  mockOperatorViewer,
  mockViewer,
} from '@platform/testing/memberships/fixtures';
import { PERSON_TYPE, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { ADMIN_ROLE } from '@shinefold/db/constants';
import { values } from 'remeda';

import { canTakeContentAction, viewOnlySectionOf } from './content-permissions';

const EDITOR = mockEditorViewer();
const EVERY_ACTION = values(CONTENT_ACTION);
const OWNER_ONLY_TYPES = [
  PAGE_TEMPLATE_TYPE,
  'template_home',
  NAVIGATION_TYPE,
  FOOTER_TYPE,
  REDIRECT_TYPE,
  SITE_DETAILS_TYPE,
];
const PAGE_TYPES = [
  ADDED_PAGE_TYPE,
  'page_privacyDocument',
  'page_legalDocument',
  'page_topic',
  'page_tag',
];
const EDITOR_TYPES = [
  POST_PAGE_TYPE,
  'module_cta',
  'block_faq',
  'blog_topic',
  'blog_tag',
  PERSON_TYPE,
  MOCK_LINK_TYPE_NAME,
];
const PAGE_EDITOR_ACTIONS = [
  CONTENT_ACTION.CREATE,
  CONTENT_ACTION.DUPLICATE,
  CONTENT_ACTION.EDIT,
  CONTENT_ACTION.PUBLISH,
  CONTENT_ACTION.DISCARD,
];
const PAGE_OWNER_ACTIONS = [
  CONTENT_ACTION.UNPUBLISH,
  CONTENT_ACTION.MOVE_TO_TRASH,
];

const ALLOWS = 'allows $action on $type';
const REFUSES = 'refuses $action on $type';

const pairs = (types: readonly string[], actions: readonly TContentAction[]) =>
  types.flatMap((type) => actions.map((action) => ({ type, action })));

describe(canTakeContentAction, () => {
  describe.each([
    { viewer: 'the owner', records: mockViewer() },
    { viewer: 'an operator', records: mockOperatorViewer(ADMIN_ROLE.ADMIN) },
  ])('for $viewer', ({ records }) => {
    it.each(
      pairs(
        [...OWNER_ONLY_TYPES, ...PAGE_TYPES, ...EDITOR_TYPES],
        EVERY_ACTION,
      ),
    )(ALLOWS, ({ type, action }) => {
      expect(canTakeContentAction(records, type, action)).toBe(true);
    });
  });

  describe('for an editor', () => {
    it.each([
      ...pairs(OWNER_ONLY_TYPES, EVERY_ACTION),
      ...pairs(PAGE_TYPES, PAGE_OWNER_ACTIONS),
    ])(REFUSES, ({ type, action }) => {
      expect(canTakeContentAction(EDITOR, type, action)).toBe(false);
    });

    it.each([
      ...pairs(PAGE_TYPES, PAGE_EDITOR_ACTIONS),
      ...pairs(EDITOR_TYPES, EVERY_ACTION),
    ])(ALLOWS, ({ type, action }) => {
      expect(canTakeContentAction(EDITOR, type, action)).toBe(true);
    });
  });
});

describe(viewOnlySectionOf, () => {
  it.each([
    { type: PAGE_TEMPLATE_TYPE, section: OWNER_ONLY_SECTION.TEMPLATES },
    { type: NAVIGATION_TYPE, section: OWNER_ONLY_SECTION.NAVIGATION },
    { type: FOOTER_TYPE, section: OWNER_ONLY_SECTION.FOOTER },
    { type: REDIRECT_TYPE, section: OWNER_ONLY_SECTION.REDIRECTS },
    { type: SITE_DETAILS_TYPE, section: OWNER_ONLY_SECTION.SITE_DETAILS },
  ])('names $section for an editor viewing $type', ({ type, section }) => {
    expect(viewOnlySectionOf(EDITOR, type)).toBe(section);
  });

  it.each([...PAGE_TYPES, ...EDITOR_TYPES])(
    'names no section for an editor viewing %s',
    (type) => {
      expect(viewOnlySectionOf(EDITOR, type)).toBeUndefined();
    },
  );

  it.each(OWNER_ONLY_TYPES)(
    'names no section for the owner viewing %s',
    (type) => {
      expect(viewOnlySectionOf(mockViewer(), type)).toBeUndefined();
    },
  );
});
