import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_POST_PREFIX,
  MOCK_POST_SLUG,
  MOCK_POST_TITLE,
} from '@platform/testing/content-editor/fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useState } from 'react';

import { AddressField, type TAddressFieldProps } from './address-field';

const MOCK_LABEL = 'Address';
const MOCK_SOURCE_NAME = 'Title';
const MOCK_ERROR = 'Enter an address.';
const GENERATE_NAME = {
  name: messages.contentDocumentForm.generateFrom.replace(
    '{source}',
    MOCK_SOURCE_NAME,
  ),
};

type THarnessProps = Omit<TAddressFieldProps, 'slug' | 'onChange'> & {
  initialSlug: string;
};

const AddressFieldHarness = ({ initialSlug, ...props }: THarnessProps) => {
  const [slug, setSlug] = useState(initialSlug);

  return <AddressField {...props} slug={slug} onChange={setSlug} />;
};

const setup = customRender(AddressFieldHarness, {
  initialSlug: '',
  formField: { label: MOCK_LABEL },
  toFullAddress: (slug: string) => `${MOCK_POST_PREFIX}${slug}`,
  source: { name: MOCK_SOURCE_NAME, text: MOCK_POST_TITLE },
  isReadOnly: false,
});

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
});

describe(`<${AddressField.name}/>`, () => {
  describe('with a source and an empty address', () => {
    let input: HTMLElement;

    beforeEach(() => {
      setup();
      input = screen.getByRole('textbox', { name: MOCK_LABEL });
    });

    describe('once an address is typed', () => {
      beforeEach(async () => {
        await user.type(input, MOCK_POST_TITLE);
      });

      it('describes the field with the full address as it is typed', () => {
        expect(input).toHaveAccessibleDescription(
          `${MOCK_POST_PREFIX}${MOCK_POST_SLUG}`,
        );
      });

      it('tidies it into a slug once the field is left', async () => {
        await user.tab();

        expect(input).toHaveValue(MOCK_POST_SLUG);
      });
    });

    it('shows the prefix alone for an empty address', () => {
      expect(input).toHaveAccessibleDescription(MOCK_POST_PREFIX);
    });

    it('fills the address from its source', async () => {
      const generateButton = screen.getByRole('button', GENERATE_NAME);

      await user.click(generateButton);

      expect(input).toHaveValue(MOCK_POST_SLUG);
    });
  });

  it('offers no generate action without a source', () => {
    setup({ source: undefined });

    const generateButton = screen.queryByRole('button', GENERATE_NAME);

    expect(generateButton).not.toBeInTheDocument();
  });

  it('shows a problem with the address under the field', () => {
    setup({ formField: { label: MOCK_LABEL, error: MOCK_ERROR } });

    const input = screen.getByRole('textbox', { name: MOCK_LABEL });

    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(
      `${MOCK_POST_PREFIX} ${MOCK_ERROR}`,
    );
  });

  describe.each([
    ['read-only', { isReadOnly: true }],
    [
      'locked',
      { formField: { label: MOCK_LABEL, control: { isLocked: true } } },
    ],
  ])('when %s', (_label, props) => {
    beforeEach(() => {
      setup({ ...props, initialSlug: MOCK_POST_SLUG });
    });

    it('shows its address and the full address', () => {
      const input = screen.getByRole('textbox', { name: MOCK_LABEL });

      expect(input).toHaveValue(MOCK_POST_SLUG);
      expect(input).toHaveAccessibleDescription(
        `${MOCK_POST_PREFIX}${MOCK_POST_SLUG}`,
      );
    });

    it('offers no generate action', () => {
      const generateButton = screen.queryByRole('button', GENERATE_NAME);

      expect(generateButton).not.toBeInTheDocument();
    });
  });
});
