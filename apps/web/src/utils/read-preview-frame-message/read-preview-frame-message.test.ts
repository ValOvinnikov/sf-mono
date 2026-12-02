import { faker } from '@faker-js/faker';
import {
  COLOR_MODE,
  PREVIEW_FRAME_FOCUS_MODE,
  PREVIEW_FRAME_MESSAGE_TYPE,
} from '@shinefold/config';

import { readPreviewFrameMessage } from './read-preview-frame-message';

faker.seed(8478);

const MOCK_FOCUS_MESSAGE = {
  type: PREVIEW_FRAME_MESSAGE_TYPE.FOCUS,
  moduleIds: [faker.string.uuid()],
  mode: PREVIEW_FRAME_FOCUS_MODE.OUTLINE,
  outlineColor: faker.color.rgb(),
};

describe(readPreviewFrameMessage, () => {
  it.each([
    { type: PREVIEW_FRAME_MESSAGE_TYPE.REFRESH, url: faker.internet.url() },
    MOCK_FOCUS_MESSAGE,
    { type: PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE, colorMode: COLOR_MODE.DARK },
  ])('reads a well-formed $type message', (message) => {
    expect(readPreviewFrameMessage(message)).toEqual(message);
  });

  it.each([
    ['a string', faker.lorem.word()],
    ['null', null],
    ['an unknown type', { type: PREVIEW_FRAME_MESSAGE_TYPE.LOADED }],
    [
      'a focus message with an unknown mode',
      { ...MOCK_FOCUS_MESSAGE, mode: faker.lorem.word() },
    ],
    [
      'a refresh message with no address',
      { type: PREVIEW_FRAME_MESSAGE_TYPE.REFRESH },
    ],
  ])('ignores %s', (_label, data) => {
    expect(readPreviewFrameMessage(data)).toBeUndefined();
  });
});
