import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import {
  MOCK_SITE_ADDRESS,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { SlugField } from './slug-field';

const MOCK_SLUG = 'pricing-explained';
const POST_PREFIX = `${MOCK_SITE_ADDRESS}/blog/`;

let user: UserEvent;
let input: HTMLElement;

beforeEach(() => {
  user = userEvent.setup();
  renderInContentDocumentForm(<ContentField path={['slug']} />, {
    document: mockPostDocument(),
  });
  input = screen.getByRole('textbox');
});

describe(`<${SlugField.name}/>`, () => {
  it('shows the site address and the page kind’s prefix for an empty address', () => {
    expect(input).toHaveAccessibleDescription(POST_PREFIX);
  });

  it('fills the address from the document’s title', async () => {
    const generateButton = screen.getByRole('button');

    await user.click(generateButton);

    expect(input).toHaveValue(MOCK_SLUG);
    expect(input).toHaveAccessibleDescription(`${POST_PREFIX}${MOCK_SLUG}`);
  });
});
