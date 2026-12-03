import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import {
  MOCK_POST_PREFIX,
  MOCK_POST_SLUG,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_PARENT_PAGE_ADDRESS,
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { SlugField } from './slug-field';

vi.mock('@platform/server/content/media/get-field-images-action');

let user: UserEvent;

const MOCK_PARENT_ID = mockPageId();

beforeEach(() => {
  user = userEvent.setup();
});

describe(`<${SlugField.name}/>`, () => {
  it('puts a nested page’s parent addresses before its own', () => {
    renderInContentDocumentForm(<ContentField path={['slug']} />, {
      document: mockLandingPageDocument({
        parent: mockReference(MOCK_PARENT_ID),
        slug: { _type: 'slug', current: MOCK_POST_SLUG },
      }),
      pageAddresses: { [MOCK_PARENT_ID]: MOCK_PARENT_PAGE_ADDRESS },
    });
    const input = screen.getByRole('textbox');

    expect(input).toHaveAccessibleDescription(
      expect.stringContaining(
        `${MOCK_TENANT_DOMAIN}${MOCK_PARENT_PAGE_ADDRESS}/${MOCK_POST_SLUG}`,
      ),
    );
  });

  it('fills the address from the document’s title under its page kind’s prefix', async () => {
    renderInContentDocumentForm(<ContentField path={['slug']} />, {
      document: mockPostDocument(),
    });
    const input = screen.getByRole('textbox');
    const generateButton = screen.getByRole('button');

    await user.click(generateButton);

    expect(input).toHaveValue(MOCK_POST_SLUG);
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining(`${MOCK_POST_PREFIX}${MOCK_POST_SLUG}`),
    );
  });
});
