import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import {
  PAGE_EDITOR_BOARD_FIELD_ANCHOR,
  PAGE_EDITOR_BOARD_PARITY_NAME as NAME,
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import messages from '@platform/i18n/messages/en.json';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_LINK_LABEL_FIELD,
  mockLinkDocument,
  mockLocalizedValue,
} from '@platform/testing/content-editor/fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { page } from 'vitest/browser';

import { LocalizedField } from './localized-field';

vi.mock('@platform/server/content/media/get-field-images-action', () => ({
  getFieldImagesAction: vi.fn(),
}));
vi.mock('@platform/server/content/media/list-media-action', () => ({
  listMediaAction: vi.fn(),
}));
vi.mock('@platform/server/content/list-reference-candidates-action', () => ({
  listReferenceCandidatesAction: vi.fn(),
}));
vi.mock('@platform/server/content/list-saved-links-action', () => ({
  listSavedLinksAction: vi.fn(),
}));
vi.mock('@platform/server/content/media/record-media-upload-action', () => ({
  recordMediaUploadAction: vi.fn(),
}));
vi.mock('@platform/server/content/resolve-rich-text-links-action', () => ({
  resolveRichTextLinksAction: vi.fn(),
}));
vi.mock('@platform/server/content/save-pasted-rich-text-links-action', () => ({
  savePastedRichTextLinksAction: vi.fn(),
}));
vi.mock('@platform/server/content/save-rich-text-link-action', () => ({
  saveRichTextLinkAction: vi.fn(),
}));

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.PAGE_EDITOR];
const FIELD_WIDTH_PROPERTIES = ['width'] as const;
const LABEL = messages.contentModel.link.fields.label.label;
const MISSING_DUTCH_NOTE = makeEnTranslator(
  'contentDocumentForm.localized',
).markup('missingIn', {
  language: messages.languageNames.NL,
  link: (chunks: string) => chunks,
});

describe(`<${LocalizedField.name}/> against the PageEditor board`, () => {
  it('matches the board’s Dutch not-translated line under a field', async () => {
    await renderScreen(
      inContentDocumentForm(<ContentField path={[MOCK_LINK_LABEL_FIELD]} />, {
        document: mockLinkDocument({
          [MOCK_LINK_LABEL_FIELD]: mockLocalizedValue({
            [LOCALE_ISO_CODES.EN]: 'Create your site',
          }),
        }),
        languageState: mockContentLanguageState(),
      }),
      PREVIEW_DEVICE.DESKTOP,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.MISSING_TRANSLATION_NOTE,
          locator: page.getByText(MISSING_DUTCH_NOTE, { exact: true }),
          skipped: FIELD_WIDTH_PROPERTIES,
          anchor: {
            name: PAGE_EDITOR_BOARD_FIELD_ANCHOR,
            locator: page.getByRole('textbox', { name: LABEL }),
          },
        },
      ],
    });
  });
});
