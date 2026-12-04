import { faker } from '@faker-js/faker';
import { KEY } from '@platform/constants/keyboard';
import { customRender, screen } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { Dialog } from './dialog';

faker.seed(5995);

const MOCK_TITLE = faker.lorem.sentence();
const MOCK_BODY = faker.lorem.sentence();
const MOCK_FOOTER_LABEL = faker.lorem.words(2);
const MOCK_CLOSE_LABEL = faker.lorem.words(3);

const onOpenChangeMock = vi.fn();

const setup = customRender(Dialog, {
  isOpen: true,
  onOpenChange: onOpenChangeMock,
  heading: { title: MOCK_TITLE },
  footer: <button type="button">{MOCK_FOOTER_LABEL}</button>,
  children: <p>{MOCK_BODY}</p>,
});

describe(`<${Dialog.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    onOpenChangeMock.mockReset();
  });

  describe('without a close label', () => {
    beforeEach(() => {
      setup();
    });

    it('shows the title, body and footer in a named dialog', () => {
      const dialog = screen.getByRole('dialog', { name: MOCK_TITLE });
      const body = screen.getByText(MOCK_BODY);
      const footerButton = screen.getByRole('button', {
        name: MOCK_FOOTER_LABEL,
      });

      expect(dialog).toBeVisible();
      expect(body).toBeVisible();
      expect(footerButton).toBeVisible();
    });

    it('offers no close button', () => {
      const closeButton = screen.queryByRole('button', {
        name: MOCK_CLOSE_LABEL,
      });

      expect(closeButton).not.toBeInTheDocument();
    });
  });

  it('is described by its description', () => {
    setup({ heading: { title: MOCK_TITLE, description: MOCK_BODY } });
    const dialog = screen.getByRole('dialog', { name: MOCK_TITLE });

    expect(dialog).toHaveAccessibleDescription(MOCK_BODY);
  });

  it('focuses the first control in its body on open', async () => {
    setup({ children: <input aria-label={MOCK_BODY} /> });

    const field = screen.getByRole('textbox', { name: MOCK_BODY });

    await vi.waitFor(() => expect(field).toHaveFocus());
  });

  describe('with a close label', () => {
    beforeEach(() => {
      setup({ heading: { title: MOCK_TITLE, closeLabel: MOCK_CLOSE_LABEL } });
    });

    it('asks to close from its close button', async () => {
      const closeButton = screen.getByRole('button', {
        name: MOCK_CLOSE_LABEL,
      });

      await user.click(closeButton);

      expect(onOpenChangeMock).toHaveBeenCalledWith(false);
    });
  });

  it('still focuses the first control in its body with a close label', async () => {
    setup({
      heading: { title: MOCK_TITLE, closeLabel: MOCK_CLOSE_LABEL },
      children: <input aria-label={MOCK_BODY} />,
    });

    const field = screen.getByRole('textbox', { name: MOCK_BODY });

    await vi.waitFor(() => expect(field).toHaveFocus());
  });

  it('renders nothing while closed', () => {
    setup({ isOpen: false });

    const dialog = screen.queryByRole('dialog');

    expect(dialog).not.toBeInTheDocument();
  });

  describe.each([
    [KEY.ESCAPE, () => user.keyboard(USER_EVENT_KEY.ESCAPE)],
    ['a backdrop click', () => user.click(document.body)],
  ])('on %s', (_, dismiss) => {
    it('asks to close', async () => {
      setup();

      await dismiss();

      expect(onOpenChangeMock).toHaveBeenCalledWith(false);
    });

    it('stays open while pending', async () => {
      setup({ isPending: true });

      await dismiss();

      expect(onOpenChangeMock).not.toHaveBeenCalled();
    });
  });
});
