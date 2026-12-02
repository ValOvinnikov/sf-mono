import { faker } from '@faker-js/faker';
import {
  customRender,
  fireEvent,
  screen,
} from '@shinefold/ui/testing/custom-render';
import { MOCK_PERSON_NAME } from '@shinefold/ui/testing/fixtures';

import { Avatar } from './avatar';

faker.seed(123);

const MOCK_PHOTO_SRC = faker.image.url();
const MOCK_PHOTO_ALT = faker.lorem.words(2);
const MOCK_PERSON_INITIALS = 'JD';

const setup = customRender(Avatar, {
  alt: MOCK_PERSON_NAME,
  name: MOCK_PERSON_NAME,
});

describe(`<${Avatar.name}/>`, () => {
  describe('with the default props', () => {
    beforeEach(() => {
      setup();
    });

    it('renders initials when there is no src', () => {
      const initials = screen.getByText(MOCK_PERSON_INITIALS);

      expect(initials).toBeVisible();
    });

    it('gives the initials a text alternative from alt', () => {
      const textAlternative = screen.getByText(MOCK_PERSON_NAME);

      expect(textAlternative).toBeVisible();
    });
  });

  describe('with an image and no focal point', () => {
    let photo: HTMLElement;

    beforeEach(() => {
      setup({ src: MOCK_PHOTO_SRC, alt: MOCK_PHOTO_ALT });
      photo = screen.getByRole('img', { name: MOCK_PHOTO_ALT });
    });

    it('renders the image', () => {
      expect(photo).toBeVisible();
    });

    it('centres the image', () => {
      expect(photo.style.objectPosition).toBe('');
    });
  });

  it('keeps the focal point of the image in view', () => {
    setup({
      src: MOCK_PHOTO_SRC,
      alt: MOCK_PHOTO_ALT,
      focalPoint: { x: 0.5, y: 0.1 },
    });

    const photo = screen.getByRole('img', { name: MOCK_PHOTO_ALT });

    expect(photo.style.objectPosition).toBe('50% 10%');
  });

  it.each([
    { case: 'a three-part name', name: 'John Michael Doe', initials: 'JM' },
    { case: 'a dotted email', name: 'jane.smith@example.com', initials: 'JS' },
    { case: 'an undotted email', name: 'madonna@example.com', initials: 'MA' },
    { case: 'a single token', name: 'madonna', initials: 'MA' },
  ])('derives 2 initials from $case', ({ name, initials }) => {
    setup({ alt: name, name });

    const derivedInitials = screen.getByText(initials);

    expect(derivedInitials).toBeVisible();
  });

  it('renders no image when alt is empty', () => {
    setup({ src: MOCK_PHOTO_SRC, alt: '' });

    const photo = screen.queryByRole('img');

    expect(photo).not.toBeInTheDocument();
  });

  it('renders no text alternative beside the initials when alt is empty', () => {
    setup({ alt: '' });

    const initials = screen.getByText(MOCK_PERSON_INITIALS);
    const textAlternative = screen.queryByText(MOCK_PERSON_NAME);

    expect(initials).toBeVisible();
    expect(textAlternative).not.toBeInTheDocument();
  });

  it('calls onImageError when the image fails to load', () => {
    const onImageError = vi.fn();
    setup({ src: MOCK_PHOTO_SRC, alt: MOCK_PHOTO_ALT, onImageError });

    const image = screen.getByRole('img', { name: MOCK_PHOTO_ALT });
    fireEvent.error(image);

    expect(onImageError).toHaveBeenCalledOnce();
  });
});
