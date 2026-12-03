import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import {
  MOCK_POST_PREFIX,
  MOCK_POST_SLUG,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { SlugField } from './slug-field';

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  renderInContentDocumentForm(<ContentField path={['slug']} />, {
    document: mockPostDocument(),
  });
});

describe(`<${SlugField.name}/>`, () => {
  it('fills the address from the document’s title under its page kind’s prefix', async () => {
    const input = screen.getByRole('textbox');
    const generateButton = screen.getByRole('button');

    await user.click(generateButton);

    expect(input).toHaveValue(MOCK_POST_SLUG);
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining(`${MOCK_POST_PREFIX}${MOCK_POST_SLUG}`),
    );
  });
});
