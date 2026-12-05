import { faker } from '@faker-js/faker';
import { GuardedLink } from '@platform/components/shared/guarded-link';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { useRouter } from '@platform/i18n/base-navigation';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  customRender,
  renderHook,
  screen,
  waitFor,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { loadDocument } from '@platform/utils/load-document/load-document';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { TMaybeNull } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import {
  UnsavedChangesProvider,
  useInterceptNavigation,
  useUnsavedChangesGuard,
  type TUnsavedChangesGuard,
} from './unsaved-changes-provider';

vi.mock('@platform/i18n/base-navigation');
vi.mock('@platform/utils/load-document/load-document');

faker.seed(21);

const MOCK_PAGE_TITLE = faker.lorem.words(2);
const MOCK_LINK_LABEL = faker.lorem.word();
const MOCK_HREF = `/${faker.lorem.slug()}`;
const MOCK_FRAMING_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.PAGES,
  MOCK_CONTENT_DOCUMENT_ID,
);
const MOCK_NEXT_FRAMING_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.TEMPLATES,
  faker.string.uuid(),
);
const MOCK_CHANGE_COUNT = faker.number.int({ min: 2, max: 5 });
const MOCK_ENGLISH = faker.lorem.word();
const MOCK_GERMAN = faker.lorem.word();
const MOCK_LANGUAGES = [
  { language: MOCK_ENGLISH, count: 2 },
  { language: MOCK_GERMAN, count: 1 },
];
const MOCK_LANGUAGES_SUMMARY = `${MOCK_ENGLISH} 2 · ${MOCK_GERMAN} 1`;

const t = makeEnTranslator('leavePageDialog');

const { push } = vi.mocked(useRouter)();

type TPageProps = { guard: TMaybeNull<TUnsavedChangesGuard>; href: string };

const Page = ({ guard, href }: TPageProps) => {
  useUnsavedChangesGuard(guard);
  return <GuardedLink href={href}>{MOCK_LINK_LABEL}</GuardedLink>;
};

const setup = customRender(Page, { guard: null, href: MOCK_HREF });

const mockGuard = (
  overrides: Partial<TUnsavedChangesGuard> = {},
): TUnsavedChangesGuard => ({
  pageTitle: MOCK_PAGE_TITLE,
  changeCount: MOCK_CHANGE_COUNT,
  save: vi.fn().mockResolvedValue(true),
  discard: vi.fn(),
  ...overrides,
});

describe(useUnsavedChangesGuard, () => {
  it('throws when a page registers a guard outside a provider', () => {
    expect(() => renderHook(() => useUnsavedChangesGuard(null))).toThrow(
      'useUnsavedChangesGuard must be used within an UnsavedChangesProvider',
    );
  });
});

describe(useInterceptNavigation, () => {
  it('throws when a link intercepts navigation outside a provider', () => {
    expect(() => renderHook(() => useInterceptNavigation())).toThrow(
      'useInterceptNavigation must be used within an UnsavedChangesProvider',
    );
  });
});

describe(`<${UnsavedChangesProvider.name}/>`, () => {
  let user: UserEvent;

  const leaveWith = async (guard: TUnsavedChangesGuard) => {
    setup({ guard });
    const link = screen.getByRole('link', { name: MOCK_LINK_LABEL });

    await user.click(link);
  };

  beforeEach(() => {
    user = userEvent.setup();
  });

  it('lets an in-app link navigate when nothing is unsaved', async () => {
    setup();
    const link = screen.getByRole('link', { name: MOCK_LINK_LABEL });

    await user.click(link);

    const dialog = screen.queryByRole('alertdialog');
    expect(push).toHaveBeenCalledWith(MOCK_HREF);
    expect(dialog).not.toBeInTheDocument();
  });

  describe('with unsaved changes', () => {
    let guard: TUnsavedChangesGuard;

    beforeEach(async () => {
      guard = mockGuard();
      await leaveWith(guard);
    });

    it('asks before an in-app link navigates', () => {
      const dialog = screen.getByRole('alertdialog', { name: t('title') });

      expect(dialog).toHaveAccessibleDescription(
        t('description', {
          count: MOCK_CHANGE_COUNT,
          page: MOCK_PAGE_TITLE,
        }),
      );
      expect(push).not.toHaveBeenCalled();
    });

    it('stays on the page on Stay', async () => {
      const dialog = screen.getByRole('alertdialog');
      const stayButton = screen.getByRole('button', { name: t('stay') });

      await user.click(stayButton);

      await waitFor(() => expect(dialog).not.toBeInTheDocument());
      expect(push).not.toHaveBeenCalled();
      expect(guard.discard).not.toHaveBeenCalled();
    });

    it('discards and navigates on Discard and leave', async () => {
      const discardButton = screen.getByRole('button', {
        name: t('discardAndLeave'),
      });

      await user.click(discardButton);

      expect(guard.discard).toHaveBeenCalledTimes(1);
      expect(push).toHaveBeenCalledWith(MOCK_HREF);
    });

    it('navigates after a successful save on Save and leave', async () => {
      const saveButton = screen.getByRole('button', {
        name: t('saveAndLeave'),
      });

      await user.click(saveButton);

      await waitFor(() => expect(push).toHaveBeenCalledWith(MOCK_HREF));
      expect(guard.save).toHaveBeenCalledTimes(1);
    });
  });

  it('stays on the page when Save and leave fails to save', async () => {
    await leaveWith(mockGuard({ save: vi.fn().mockResolvedValue(false) }));
    const dialog = screen.getByRole('alertdialog');
    const saveButton = screen.getByRole('button', { name: t('saveAndLeave') });

    await user.click(saveButton);

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(push).not.toHaveBeenCalled();
  });

  it('names the changes per language when the page gives a breakdown', async () => {
    await leaveWith(
      mockGuard({
        changeCount: MOCK_CHANGE_COUNT,
        changesByLanguage: MOCK_LANGUAGES,
      }),
    );

    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveAccessibleDescription(
      t('descriptionByLanguage', {
        count: MOCK_CHANGE_COUNT,
        page: MOCK_PAGE_TITLE,
        languages: MOCK_LANGUAGES_SUMMARY,
      }),
    );
  });

  describe('with a save to finish before leaving', () => {
    it('saves, then navigates without asking', async () => {
      const saveBeforeLeaving = vi.fn().mockResolvedValue(true);
      await leaveWith(mockGuard({ saveBeforeLeaving }));

      await waitFor(() => expect(push).toHaveBeenCalledWith(MOCK_HREF));
      const dialog = screen.queryByRole('alertdialog');
      expect(saveBeforeLeaving).toHaveBeenCalledTimes(1);
      expect(dialog).not.toBeInTheDocument();
    });

    it('asks before leaving when that save fails', async () => {
      await leaveWith(
        mockGuard({ saveBeforeLeaving: vi.fn().mockResolvedValue(false) }),
      );

      const dialog = await screen.findByRole('alertdialog', {
        name: t('title'),
      });
      expect(dialog).toBeInTheDocument();
      expect(push).not.toHaveBeenCalled();
    });
  });

  describe('on a link to a screen that frames the site', () => {
    const clickLink = async (guard: TMaybeNull<TUnsavedChangesGuard>) => {
      setup({ guard, href: MOCK_FRAMING_HREF });
      const link = screen.getByRole('link', { name: MOCK_LINK_LABEL });

      await user.click(link);
    };

    it('loads it as a whole document when nothing is unsaved', async () => {
      await clickLink(null);

      expect(loadDocument).toHaveBeenCalledExactlyOnceWith(MOCK_FRAMING_HREF);
      expect(push).not.toHaveBeenCalled();
    });

    it('saves first, then loads it as a whole document', async () => {
      const saveBeforeLeaving = vi.fn().mockResolvedValue(true);
      await clickLink(mockGuard({ saveBeforeLeaving }));

      await waitFor(() =>
        expect(loadDocument).toHaveBeenCalledExactlyOnceWith(MOCK_FRAMING_HREF),
      );
      expect(saveBeforeLeaving).toHaveBeenCalledOnce();
      expect(push).not.toHaveBeenCalled();
    });
  });

  describe('from a screen that frames the site', () => {
    beforeEach(() => {
      window.history.pushState(null, '', MOCK_FRAMING_HREF);
    });

    afterEach(() => {
      window.history.pushState(null, '', '/');
    });

    it('moves to another such screen in place when nothing is unsaved', async () => {
      setup({ href: MOCK_NEXT_FRAMING_HREF });
      const link = screen.getByRole('link', { name: MOCK_LINK_LABEL });

      await user.click(link);

      expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_NEXT_FRAMING_HREF);
      expect(loadDocument).not.toHaveBeenCalled();
    });

    it('saves first, then moves to another such screen in place', async () => {
      const saveBeforeLeaving = vi.fn().mockResolvedValue(true);
      setup({
        guard: mockGuard({ saveBeforeLeaving }),
        href: MOCK_NEXT_FRAMING_HREF,
      });
      const link = screen.getByRole('link', { name: MOCK_LINK_LABEL });

      await user.click(link);

      await waitFor(() =>
        expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_NEXT_FRAMING_HREF),
      );
      expect(saveBeforeLeaving).toHaveBeenCalledOnce();
      expect(loadDocument).not.toHaveBeenCalled();
    });
  });
});
