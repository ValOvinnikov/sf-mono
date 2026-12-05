import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { SECTION_NAVIGATION_FIELD } from '@shinefold/config/content-model/fields';

import { ContentField } from './content-field';

const renderSwitch = (hiddenFieldNames?: readonly string[]) =>
  renderInContentDocumentForm(
    <ContentField path={[SECTION_NAVIGATION_FIELD]} />,
    { document: mockLandingPageDocument(), hiddenFieldNames },
  );

describe(`<${ContentField.name}/>`, () => {
  it('shows a landing page its section-navigation switch', () => {
    renderSwitch();

    const toggle = screen.getByRole('switch');

    expect(toggle).toBeVisible();
  });

  it('leaves out a field the page names hidden', () => {
    renderSwitch([SECTION_NAVIGATION_FIELD]);

    const toggle = screen.queryByRole('switch');

    expect(toggle).not.toBeInTheDocument();
  });

  it('marks a field of a one-language document with that language', () => {
    renderInContentDocumentForm(<ContentField path={[POST_FIELD.TITLE]} />, {
      document: mockPostDocument({ language: LOCALE_ISO_CODES.NL }),
    });

    const input = screen.getByRole('textbox', {
      name: messages.contentModel.page_post.fields.title.label,
    });

    expect(input).toHaveAttribute('lang', LOCALE_BCP47_TAGS.NL);
  });
});
