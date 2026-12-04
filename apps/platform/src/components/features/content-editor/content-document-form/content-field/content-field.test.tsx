import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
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
});
