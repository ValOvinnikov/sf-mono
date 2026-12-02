import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import { mockReference } from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { ICONS } from '@shinefold/config/constants';

import { hasFeatureVisual } from './feature';

const MOCK_IMAGE = { _type: 'localizedImageWithAlt', asset: mockReference() };

describe(hasFeatureVisual, () => {
  it.each([
    { case: 'an icon', document: { icon: ICONS.ROCKET }, expected: true },
    { case: 'an image', document: { image: MOCK_IMAGE }, expected: true },
    {
      case: 'an icon and an image',
      document: { icon: ICONS.ROCKET, image: MOCK_IMAGE },
      expected: true,
    },
    { case: 'neither an icon nor an image', document: {}, expected: false },
    { case: 'an empty icon', document: { icon: '' }, expected: false },
  ])(ANSWERS_CASE_TITLE, ({ document, expected }) => {
    expect(hasFeatureVisual(mockFieldScope({ document }))).toBe(expected);
  });
});
