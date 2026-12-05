import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { loadGuidePageAction } from '@platform/server/content/load-guide-page-action';
import { matchGuideSettingAction } from '@platform/server/content/match-guide-setting-action';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { MOCK_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_GUIDE,
  MOCK_PAGE,
  MOCK_PAGE_DOCUMENT,
  MOCK_SHOWN_IN_DUTCH,
  MOCK_SHOWN_IN_ENGLISH,
  MOCK_SIDEBAR_TITLE,
  MOCK_TOP_DOCUMENT,
} from '@platform/testing/content-editor/guide-builder-fixtures';
import { mockGuidePage } from '@platform/testing/content-editor/guide-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  guideSidebar,
  readersCard,
  setupGuideBuilder,
  useGuideBuilderActions,
} from '@platform/testing/content-editor/render-guide-builder';
import { act } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  SECTION_NAVIGATION_TITLE_FIELD,
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SECTION_NAVIGATION_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { GuideBuilderView } from './guide-builder-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/load-guide-page-action');
vi.mock('@platform/server/content/match-guide-setting-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/publish-guide-action');
vi.mock('@platform/server/content/reorder-section-pages-action');
vi.mock('@platform/server/content/resolve-content-preview-action');
vi.mock('@platform/server/content/save-content-draft-action');

const t = makeEnTranslator('guide');
const tLanguage = makeEnTranslator('languageNames');

describe(`<${GuideBuilderView.name}/>`, () => {
  useGuideBuilderActions();

  describe('settings beside the preview', () => {
    let user: UserEvent;

    const waitForSave = () =>
      act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));

    const switchNamed = (name: string) =>
      readersCard().getByRole('switch', { name });

    const expectSaved = (documentId: string, document: TContentDocument) =>
      expect(saveContentDraftAction).toHaveBeenLastCalledWith(
        MOCK_TENANT_ID,
        CONTENT_SECTION.PAGES,
        documentId,
        { document, revision: MOCK_CONTENT_REVISION },
      );

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('saves the sidebar title to the top page and refreshes the preview', async () => {
      await setupGuideBuilder();

      await user.type(
        guideSidebar().getByRole('textbox', { name: t('sidebarTitle') }),
        MOCK_SIDEBAR_TITLE,
      );
      await waitForSave();

      expectSaved(MOCK_GUIDE.id, {
        ...MOCK_TOP_DOCUMENT,
        [SECTION_NAVIGATION_TITLE_FIELD]: MOCK_SIDEBAR_TITLE,
      });
      await vi.waitFor(() => {
        expect(resolveContentPreviewAction).toHaveBeenCalledTimes(2);
      });
    });

    it.each([
      [t('previousNext'), SHOW_PREVIOUS_NEXT_LINKS_FIELD, false],
      [t('subPages'), SHOW_SUB_PAGES_IN_NAVIGATION_FIELD, true],
      [
        t('fullWidth', { title: MOCK_GUIDE_PAGE_TITLE }),
        SHOW_SECTION_NAVIGATION_FIELD,
        false,
      ],
    ])('saves "%s" to the top page', async (name, field, saved) => {
      await setupGuideBuilder();

      await user.click(switchNamed(name));
      await waitForSave();

      expectSaved(MOCK_GUIDE.id, { ...MOCK_TOP_DOCUMENT, [field]: saved });
      expect(matchGuideSettingAction).not.toHaveBeenCalled();
    });

    it('saves "Full width" to the chosen page only', async () => {
      await setupGuideBuilder(
        { chosenPageId: MOCK_PAGE.id },
        MOCK_SUB_PAGE_TITLE,
      );
      const fullWidth = await readersCard().findByRole('switch', {
        name: t('fullWidth', { title: MOCK_SUB_PAGE_TITLE }),
      });

      await user.click(fullWidth);
      await waitForSave();

      expect(loadGuidePageAction).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_PAGE.id,
      );
      expectSaved(MOCK_PAGE.id, {
        ...MOCK_PAGE_DOCUMENT,
        [SHOW_SECTION_NAVIGATION_FIELD]: false,
      });
      await vi.waitFor(() => {
        expect(resolveContentPreviewAction).toHaveBeenCalledTimes(2);
      });
    });

    it.each([
      ['still loading', () => new Promise<never>(() => {})],
      ['failed to load', () => Promise.reject(new Error())],
    ])('previews a chosen page whose draft has %s', async (_, load) => {
      vi.mocked(loadGuidePageAction).mockImplementation(load);

      await setupGuideBuilder(
        { chosenPageId: MOCK_PAGE.id },
        MOCK_SUB_PAGE_TITLE,
      );
      await act(() => vi.advanceTimersByTimeAsync(0));
      const fullWidth = readersCard().queryByRole('switch', {
        name: t('fullWidth', { title: MOCK_SUB_PAGE_TITLE }),
      });

      expect(switchNamed(t('previousNext'))).toBeVisible();
      expect(fullWidth).not.toBeInTheDocument();
      expect(resolveContentPreviewAction).toHaveBeenCalledOnce();
    });

    it('matches one switch flipped twice in order', async () => {
      let finishFirst = () => {};
      vi.mocked(matchGuideSettingAction).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finishFirst = () => resolve({ outcome: ACTION_OUTCOME.SUCCESS });
          }),
      );
      await setupGuideBuilder({ languages: MOCK_SHOWN_IN_ENGLISH });
      const previousNext = switchNamed(t('previousNext'));

      await user.click(previousNext);
      await user.click(previousNext);
      const callsWhileFirstRuns = vi.mocked(matchGuideSettingAction).mock.calls
        .length;
      finishFirst();

      await vi.waitFor(() => {
        expect(matchGuideSettingAction).toHaveBeenCalledTimes(2);
      });
      expect(callsWhileFirstRuns).toBe(1);
      expect(
        vi
          .mocked(matchGuideSettingAction)
          .mock.calls.map(([, , , value]) => value),
      ).toEqual([false, true]);
    });

    it("names the sidebar title's language and matches other languages", async () => {
      await setupGuideBuilder({ languages: MOCK_SHOWN_IN_ENGLISH });
      const title = guideSidebar().getByRole('textbox', {
        name: t('sidebarTitleInLanguage', {
          language: tLanguage(LOCALE_ISO_CODES.EN),
        }),
      });

      await user.click(switchNamed(t('previousNext')));

      expect(title).toBeVisible();
      expect(matchGuideSettingAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_GUIDE.id,
        SHOW_PREVIOUS_NEXT_LINKS_FIELD,
        false,
      );
    });

    describe('on a language other than the default', () => {
      beforeEach(async () => {
        await setupGuideBuilder({
          languages: MOCK_SHOWN_IN_DUTCH,
          top: mockGuidePage(
            MOCK_TOP_DOCUMENT,
            mockLandingPageDocument({
              [SHOW_PREVIOUS_NEXT_LINKS_FIELD]: false,
            }),
          ),
        });
      });

      it('locks the switches at the default language values, saying where', async () => {
        const previousNext = switchNamed(t('previousNext'));
        const reasons = readersCard().getAllByText(
          t('setOnLanguage', { language: tLanguage(LOCALE_ISO_CODES.EN) }),
        );

        await user.click(previousNext);
        await waitForSave();

        expect(previousNext).not.toBeChecked();
        expect(reasons).toHaveLength(3);
        expect(saveContentDraftAction).not.toHaveBeenCalled();
      });

      it('keeps its own sidebar title', async () => {
        await user.type(
          guideSidebar().getByRole('textbox', {
            name: t('sidebarTitleInLanguage', {
              language: tLanguage(LOCALE_ISO_CODES.NL),
            }),
          }),
          MOCK_SIDEBAR_TITLE,
        );
        await waitForSave();

        expectSaved(MOCK_GUIDE.id, {
          ...MOCK_TOP_DOCUMENT,
          [SECTION_NAVIGATION_TITLE_FIELD]: MOCK_SIDEBAR_TITLE,
        });
      });
    });
  });
});
