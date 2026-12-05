import {
  GuideBuilderView,
  type TGuideBuilderViewProps,
} from '@platform/components/features/content-editor/guide-builder-view/guide-builder-view';
import { GuidePublishProvider } from '@platform/components/features/content-editor/guide-builder-view/guide-publish-context';
import { loadGuidePageAction } from '@platform/server/content/load-guide-page-action';
import { matchGuideSettingAction } from '@platform/server/content/match-guide-setting-action';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { customRender, screen, within } from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { UserEvent } from '@testing-library/user-event';

import { arrangePageTreeActions } from './arrange-page-tree-actions';
import { MOCK_CONTENT_REVISION } from './fixtures';
import {
  MOCK_GUIDE_VIEW_PROPS,
  MOCK_PAGE_DOCUMENT,
} from './guide-builder-fixtures';
import { mockGuidePage } from './guide-fixtures';
import { MOCK_GUIDE_PAGE_TITLE } from './page-tree-fixtures';

const t = makeEnTranslator('guide');
const tPreview = makeEnTranslator('contentPreview');
const tList = makeEnTranslator('contentList');

const GuideInPublishProvider = (props: TGuideBuilderViewProps) => (
  <GuidePublishProvider>
    <GuideBuilderView {...props} />
  </GuidePublishProvider>
);

const render = customRender(GuideInPublishProvider, MOCK_GUIDE_VIEW_PROPS);

export const findFrame = (title: string) =>
  screen.findByTitle(tPreview('frameTitle', { title }));

export const setupGuideBuilder = async (
  overrides: Parameters<typeof render>[0] = {},
  shownTitle = MOCK_GUIDE_PAGE_TITLE,
) => {
  render(overrides);
  await findFrame(shownTitle);
};

export const guideSidebar = () =>
  within(screen.getByRole('region', { name: t('sidebar') }));

export const readersCard = () =>
  within(screen.getByRole('region', { name: t('readersTitle') }));

export const previewCard = (title: string) =>
  within(screen.getByRole('region', { name: title }));

export const publishButton = (count = 1) =>
  screen.getByRole('button', { name: t('publishChanges', { count }) });

export const openAddRow = async (
  user: UserEvent,
  name: string,
  inputName: string,
) => {
  await user.click(guideSidebar().getByRole('button', { name }));
  return guideSidebar().getByRole('textbox', { name: inputName });
};

export const rowMenuButton = (title: string) =>
  guideSidebar().queryByRole('button', {
    name: tList('rowActionsLabel', { title }),
  });

export const openRowMenu = async (user: UserEvent, title: string) => {
  const opener = guideSidebar().getByRole('button', {
    name: tList('rowActionsLabel', { title }),
  });
  await user.click(opener);
  return screen.findByRole('menuitem', { name: t('moveToChapter') });
};

export const useGuideBuilderActions = () => {
  let restoreResizeObserver: () => void;

  beforeEach(() => {
    restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
    arrangePageTreeActions();
    vi.mocked(resolveContentPreviewAction).mockResolvedValue(
      mockReadyDraftPreview(),
    );
    vi.mocked(saveContentDraftAction).mockImplementation(
      async (_tenantId, _section, _documentId, { revision }) => ({
        outcome: ACTION_OUTCOME.SUCCESS,
        revision: (revision ?? MOCK_CONTENT_REVISION) + 1,
        matchesPublished: false,
      }),
    );
    vi.mocked(loadGuidePageAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      ...mockGuidePage(MOCK_PAGE_DOCUMENT),
    });
    vi.mocked(matchGuideSettingAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    restoreResizeObserver();
  });
};
