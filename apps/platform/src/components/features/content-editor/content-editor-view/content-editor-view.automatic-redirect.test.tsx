import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_REDIRECT_SOURCE,
  mockAutomaticRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import { mockContentReferences } from '@platform/testing/content-editor/reference-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { ContentEditorView } from './content-editor-view';

const tEditor = makeEnTranslator('contentEditor');
const tModel = makeEnTranslator('contentModel');
const tLanguage = makeEnTranslator('languageNames');

const setup = customRender(ContentEditorView, {
  document: mockAutomaticRedirectDocument(),
  revision: MOCK_CONTENT_REVISION,
  saveDraft: mockSaveContentDraft(),
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  context: MOCK_CONTENT_MODEL_CONTEXT,
  references: mockContentReferences(),
  siteAddress: MOCK_TENANT_DOMAIN,
  archivedAt: undefined,
});

describe(`<${ContentEditorView.name}/> for an automatic redirect`, () => {
  beforeEach(() => {
    setup();
  });

  it('says the site made it and it can’t be edited', () => {
    const notice = screen.getByText(tEditor('automaticRedirectNotice'));

    expect(notice).toBeInTheDocument();
  });

  it('opens every field read-only, described by the notice', () => {
    const from = screen.getByRole('textbox', {
      name: tModel('redirect.fields.source.label'),
    });
    const notes = screen.getByRole('textbox', {
      name: tModel('redirect.fields.description.label'),
    });

    expect(from).toHaveValue(MOCK_REDIRECT_SOURCE);
    expect(from).toHaveAttribute('readonly');
    expect(notes).toHaveAttribute('readonly');
    expect(from).toHaveAccessibleDescription(
      expect.stringContaining(tEditor('automaticRedirectNotice')),
    );
  });

  it('locks the include sub-pages switch', () => {
    const subPages = screen.getByRole('switch', {
      name: tModel('redirect.fields.isPrefix.label'),
    });

    expect(subPages).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
  });

  it('names its language in words', () => {
    const language = screen.getByText(tLanguage(LOCALE_ISO_CODES.EN));

    expect(language).toBeInTheDocument();
  });
});
