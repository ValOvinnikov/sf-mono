import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import { listPageLanguagesAction } from '@platform/server/content/list-page-languages-action';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import {
  mockContentLanguageState,
  unpublishedDestinationLine,
  untranslatedDestinationLine,
} from '@platform/testing/content-editor/content-language-fixtures';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor } from '@platform/testing/custom-render';
import { INTERNAL_REFERENCE_FIELD } from '@platform/utils/link-document-type/link-document-type';
import type { TPageLanguages } from '@platform/utils/link-page-languages/link-page-languages';
import {
  LINK_TYPE,
  LOCALE_ISO_CODES,
  POST_PAGE_TYPE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { LinkPageLanguagesNote } from './link-page-languages-note';

vi.mock('@platform/server/content/list-page-languages-action');
vi.mock('@platform/server/content/list-reference-candidates-action');

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_PAGE = mockReferenceCandidate();
const MOCK_TRANSLATED_PAGE = mockReferenceCandidate();
const MOCK_POST = mockReferenceCandidate({ type: POST_PAGE_TYPE });
const DUTCH_LINE = untranslatedDestinationLine(NL);
const DUTCH_DRAFT_LINE = unpublishedDestinationLine(NL);
const PUBLISHED_ENGLISH = { language: EN, isPublished: true };
const TRANSLATED_OPTION_NAME = {
  name: new RegExp(MOCK_TRANSLATED_PAGE.title!),
};

let user: UserEvent;

const linkTo = (
  pageId: string,
  overrides: Partial<TContentDocument> = {},
): TContentDocument =>
  mockLinkDocument({
    [INTERNAL_REFERENCE_FIELD]: {
      _type: SANITY_BUILT_IN_TYPE.REFERENCE,
      _ref: pageId,
    },
    ...overrides,
  });

const englishOnly = (pageId: string): TPageLanguages => ({
  pageId,
  languages: [PUBLISHED_ENGLISH],
});

const setup = ({
  document = linkTo(MOCK_PAGE.id),
  initial = englishOnly(MOCK_PAGE.id),
  offered = [EN, NL],
}: {
  document?: TContentDocument;
  initial?: TPageLanguages;
  offered?: readonly TLocaleIsoCode[];
} = {}) =>
  renderInContentDocumentForm(
    <ContentLanguageProvider value={mockContentLanguageState({ offered })}>
      <ContentField
        path={[INTERNAL_REFERENCE_FIELD]}
        after={<LinkPageLanguagesNote initial={initial} />}
      />
    </ContentLanguageProvider>,
    {
      document,
      references: mockContentReferences({
        [MOCK_PAGE.id]: MOCK_PAGE,
        [MOCK_POST.id]: MOCK_POST,
      }),
    },
  );

beforeEach(() => {
  user = userEvent.setup();
  vi.mocked(listReferenceCandidatesAction).mockResolvedValue({
    isLoaded: true,
    candidates: [MOCK_PAGE, MOCK_TRANSLATED_PAGE],
  });
  vi.mocked(listPageLanguagesAction).mockResolvedValue({
    isLoaded: true,
    languages: [PUBLISHED_ENGLISH, { language: NL, isPublished: true }],
  });
});

describe(`<${LinkPageLanguagesNote.name}/>`, () => {
  describe('linking to a page with no Dutch version', () => {
    beforeEach(() => {
      setup();
    });

    it('says which readers land on the default-language page', () => {
      const line = screen.getByText(DUTCH_LINE);

      expect(line).toBeInTheDocument();
      expect(listPageLanguagesAction).not.toHaveBeenCalled();
    });

    it('drops the line once a destination with a Dutch version is picked', async () => {
      const combobox = screen.getByRole('combobox');

      await user.click(combobox);
      const option = await screen.findByRole('option', TRANSLATED_OPTION_NAME);
      await user.click(option);

      await waitFor(() => {
        const line = screen.queryByText(DUTCH_LINE);

        expect(line).not.toBeInTheDocument();
      });
      expect(listPageLanguagesAction).toHaveBeenCalledWith(
        expect.objectContaining({ pageId: MOCK_TRANSLATED_PAGE.id }),
      );
    });
  });

  it('says a Dutch version that was never published sends readers to the English page', () => {
    setup({
      initial: {
        pageId: MOCK_PAGE.id,
        languages: [PUBLISHED_ENGLISH, { language: NL, isPublished: false }],
      },
    });

    const draftLine = screen.getByText(DUTCH_DRAFT_LINE);
    const missingLine = screen.queryByText(DUTCH_LINE);

    expect(draftLine).toBeInTheDocument();
    expect(missingLine).not.toBeInTheDocument();
  });

  it.each([
    [
      'a post',
      { document: linkTo(MOCK_POST.id), initial: englishOnly(MOCK_POST.id) },
    ],
    [
      'a web address',
      { document: linkTo(MOCK_PAGE.id, { linkType: LINK_TYPE.EXTERNAL }) },
    ],
    ['a site with one language', { offered: [EN] }],
  ])('says nothing for %s', (_, options) => {
    setup(options);

    const line = screen.queryByText(DUTCH_LINE);

    expect(line).not.toBeInTheDocument();
  });
});
