import {
  MOCK_CONTENT_MODEL_CONTEXT,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import { imageFieldOf } from '@platform/testing/content-editor/image-field-of';
import {
  MOCK_MEDIA_ALT_TEXT,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import {
  LOCALE_ISO_CODES,
  PERSON_TYPE,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';
import {
  HERO_IMAGE_FIELD,
  readLocalizedString,
} from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import {
  chooseImageValue,
  readImageAssetId,
  readImageHotspot,
  withImageHotspot,
} from './image-field-value';

const imageFaker = createMockFaker(8456);
const MOCK_KEPT_ALT = imageFaker.lorem.sentence();
const MOCK_DUTCH_ALT = imageFaker.lorem.sentence();
const MOCK_POINT = { x: 0.2, y: 0.7 };
const MOCK_IMAGE = mockMediaTile({
  altText: {
    [LOCALE_ISO_CODES.EN]: MOCK_MEDIA_ALT_TEXT,
    [LOCALE_ISO_CODES.NL]: MOCK_DUTCH_ALT,
  },
});
const MOCK_DUTCH_LIVE_CONTEXT = {
  ...MOCK_CONTENT_MODEL_CONTEXT,
  liveLanguages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL],
};

const PERSON_IMAGE = imageFieldOf(PERSON_TYPE);
const HERO_IMAGE = imageFieldOf(POST_PAGE_TYPE, HERO_IMAGE_FIELD);

describe(chooseImageValue, () => {
  it('points at the image and drops the old focal point and crop', () => {
    const chosen = chooseImageValue(
      { hotspot: MOCK_POINT, crop: MOCK_POINT },
      PERSON_IMAGE,
      MOCK_IMAGE,
      MOCK_CONTENT_MODEL_CONTEXT,
    );

    expect(readImageAssetId(chosen)).toBe(MOCK_IMAGE.id);
    expect(readImageHotspot(chosen)).toBeUndefined();
    expect(chosen).not.toHaveProperty('crop');
  });

  it('keeps typed alt text and fills each empty live language from the image', () => {
    const { alt } = chooseImageValue(
      { alt: mockLocalizedString(MOCK_KEPT_ALT) },
      PERSON_IMAGE,
      MOCK_IMAGE,
      MOCK_DUTCH_LIVE_CONTEXT,
    );

    expect(readLocalizedString(alt, LOCALE_ISO_CODES.EN)).toBe(MOCK_KEPT_ALT);
    expect(readLocalizedString(alt, LOCALE_ISO_CODES.NL)).toBe(MOCK_DUTCH_ALT);
  });

  it.each([
    { scenario: 'empty', alt: undefined, expected: MOCK_MEDIA_ALT_TEXT },
    { scenario: 'typed', alt: MOCK_KEPT_ALT, expected: MOCK_KEPT_ALT },
  ])(
    'fills single-language alt text from the image only when it is $scenario',
    ({ alt, expected }) => {
      const chosen = chooseImageValue(
        { alt },
        HERO_IMAGE,
        MOCK_IMAGE,
        MOCK_CONTENT_MODEL_CONTEXT,
      );

      expect(chosen.alt).toBe(expected);
    },
  );
});

describe(withImageHotspot, () => {
  it('gives the use its own focal point, and removes it again', () => {
    const focused = withImageHotspot({}, MOCK_POINT);

    expect(readImageHotspot(focused)).toEqual(MOCK_POINT);
    expect(readImageHotspot(withImageHotspot(focused, undefined))).toBe(
      undefined,
    );
  });
});
