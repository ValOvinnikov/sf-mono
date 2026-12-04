import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  mockContentTrashLink,
  mockContentListQuery,
  mockContentListTarget,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import {
  MOCK_REDIRECT_DESTINATION,
  MOCK_REDIRECT_SAVER_NAME,
  MOCK_REDIRECT_SOURCE,
  mockRedirectListEntry,
} from '@platform/testing/content-editor/redirect-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { REDIRECT_STATUS } from '@shinefold/config/constants';
import {
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
} from '@shinefold/config/content-model';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');

const t = makeEnTranslator('contentList');
const tEditor = makeEnTranslator('contentEditor');

const setup = customRender(ContentListView, {
  target: mockContentListTarget({ section: CONTENT_SECTION.REDIRECTS }),
  query: mockContentListQuery(),
  list: mockContentListPage({
    rows: [mockRedirectListEntry()],
    isMultilingual: false,
  }),
  trash: mockContentTrashLink(),
});

const setupWithRow = (values: Record<string, unknown>) =>
  setup({
    list: mockContentListPage({
      rows: [mockRedirectListEntry(values)],
      isMultilingual: false,
    }),
  });

describe(`<${ContentListView.name}/> for redirects`, () => {
  describe('with a manual redirect', () => {
    beforeEach(() => {
      setup();
    });

    it('heads the page with Redirects and its New action', () => {
      const heading = screen.getByRole('heading', {
        level: 1,
        name: tEditor('sections.redirects.name'),
      });
      const newRedirect = screen.getByRole('button', {
        name: tEditor('sections.redirects.newAction'),
      });

      expect(heading).toBeInTheDocument();
      expect(newRedirect).toBeInTheDocument();
    });

    it('shows where the old address sends readers, its kind and who added it', () => {
      const from = screen.getByRole('link', { name: MOCK_REDIRECT_SOURCE });
      const to = screen.getByText(MOCK_REDIRECT_DESTINATION);
      const kind = screen.getByText(
        t(`redirectKinds.${REDIRECT_STATUS.PERMANENT}`),
      );
      const addedBy = screen.getByText(new RegExp(MOCK_REDIRECT_SAVER_NAME));

      expect(from).toBeInTheDocument();
      expect(to).toBeInTheDocument();
      expect(kind).toBeInTheDocument();
      expect(addedBy).toBeInTheDocument();
    });

    it('offers the row menu', () => {
      const menu = screen.getByRole('button', {
        name: t('rowActionsLabel', { title: MOCK_REDIRECT_SOURCE }),
      });

      expect(menu).toBeInTheDocument();
    });

    it('heads its columns From, To, Kind and Added, without Status', () => {
      const added = screen.getByRole('columnheader', {
        name: t('columnAdded'),
      });
      const status = screen.queryByRole('columnheader', {
        name: t('columnStatus'),
      });

      expect(added).toBeInTheDocument();
      expect(status).not.toBeInTheDocument();
    });
  });

  it('ends both addresses of a redirect that includes sub-pages with /…', () => {
    setupWithRow({ [REDIRECT_IS_PREFIX_FIELD]: true });
    const from = screen.getByRole('link', {
      name: t('prefixAddress', { address: MOCK_REDIRECT_SOURCE }),
    });
    const to = screen.getByText(
      t('prefixAddress', { address: MOCK_REDIRECT_DESTINATION }),
    );

    expect(from).toBeInTheDocument();
    expect(to).toBeInTheDocument();
  });

  describe('with an automatic redirect', () => {
    beforeEach(() => {
      setupWithRow({ [REDIRECT_IS_AUTOMATIC_FIELD]: true });
    });

    it('says the site added it when the page moved', () => {
      const automatic = screen.getByText(t('automatic'));
      const movedNote = screen.getByText(
        new RegExp(t('addedAutomatically', { date: '' })),
      );

      expect(automatic).toBeInTheDocument();
      expect(movedNote).toBeInTheDocument();
    });

    it('reads Read-only and offers no row menu', () => {
      const readOnly = screen.getByText(t('readOnly'));
      const menu = screen.queryByRole('button', {
        name: t('rowActionsLabel', { title: MOCK_REDIRECT_SOURCE }),
      });

      expect(readOnly).toBeInTheDocument();
      expect(menu).not.toBeInTheDocument();
    });
  });
});
