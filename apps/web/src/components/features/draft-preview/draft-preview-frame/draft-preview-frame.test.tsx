import { faker } from '@faker-js/faker';
import {
  COLOR_MODE,
  COLOR_SCHEME,
  PREVIEW_FRAME_FOCUS_MODE,
  PREVIEW_FRAME_MESSAGE_TYPE,
  type TPreviewFrameMessage,
} from '@shinefold/config';
import { PREVIEW_MODULE_ID_ATTRIBUTE } from '@web/constants/draft-preview';
import { PREVIEW_TOKEN_QUERY_PARAM } from '@web/server/draft-preview/constants/constants';
import {
  act,
  customRender,
  type RenderResult,
  screen,
} from '@web/testing/custom-render';
import { useRouter } from 'next/navigation';

import { DraftPreviewFrame } from './draft-preview-frame';

faker.seed(8480);

const MOCK_PLATFORM_ORIGIN = new URL(faker.internet.url()).origin;
const MOCK_OTHER_ORIGIN = `https://${faker.internet.domainName()}.example`;
const MOCK_MODULE_ID = faker.string.uuid();
const MOCK_PATH = `/${faker.lorem.slug()}?${PREVIEW_TOKEN_QUERY_PARAM}=${faker.string.alphanumeric(24)}`;
const MODULE_TEST_ID = 'module';
const DARK_SCHEME = COLOR_SCHEME.DARK.toLowerCase();

const DARK_MESSAGE: TPreviewFrameMessage = {
  type: PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE,
  colorMode: COLOR_MODE.DARK,
};

const parentWindow = { postMessage: vi.fn() };
const replace = vi.fn();

const setup = customRender(DraftPreviewFrame, {
  platformOrigin: MOCK_PLATFORM_ORIGIN,
  children: (
    <div {...{ [PREVIEW_MODULE_ID_ATTRIBUTE]: MOCK_MODULE_ID }}>
      <section data-testid={MODULE_TEST_ID} />
    </div>
  ),
});

const postFromEditor = (
  data: TPreviewFrameMessage,
  { origin = MOCK_PLATFORM_ORIGIN, source = parentWindow as unknown } = {},
) => {
  const event = new MessageEvent('message', { origin, data });
  Object.defineProperty(event, 'source', { value: source });
  act(() => {
    window.dispatchEvent(event);
  });
};

const focusModules = (moduleIds: string[]) => {
  postFromEditor({
    type: PREVIEW_FRAME_MESSAGE_TYPE.FOCUS,
    moduleIds,
    mode: PREVIEW_FRAME_FOCUS_MODE.OUTLINE,
    outlineColor: faker.color.rgb(),
  });
};

const readColorScheme = () => document.documentElement.style.colorScheme;

describe(DraftPreviewFrame, () => {
  let rendered: RenderResult;

  beforeEach(() => {
    vi.spyOn(window, 'parent', 'get').mockReturnValue(
      parentWindow as unknown as Window,
    );
    vi.mocked(useRouter).mockReturnValue({
      replace,
    } as unknown as ReturnType<typeof useRouter>);
    Element.prototype.scrollIntoView = vi.fn();
    rendered = setup();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('style');
  });

  it('tells the platform it has loaded', () => {
    expect(parentWindow.postMessage).toHaveBeenCalledWith(
      { type: PREVIEW_FRAME_MESSAGE_TYPE.LOADED },
      MOCK_PLATFORM_ORIGIN,
    );
  });

  it('moves to a refreshed address on its own origin without scrolling', () => {
    postFromEditor({
      type: PREVIEW_FRAME_MESSAGE_TYPE.REFRESH,
      url: `${window.location.origin}${MOCK_PATH}`,
    });

    expect(replace).toHaveBeenCalledWith(MOCK_PATH, { scroll: false });
  });

  it('ignores a refresh to an address on another origin', () => {
    postFromEditor({
      type: PREVIEW_FRAME_MESSAGE_TYPE.REFRESH,
      url: `${MOCK_OTHER_ORIGIN}${MOCK_PATH}`,
    });

    expect(replace).not.toHaveBeenCalled();
  });

  describe('told to outline a module', () => {
    beforeEach(() => {
      focusModules([MOCK_MODULE_ID]);
    });

    it('outlines it', () => {
      const outlined = screen.getByTestId(MODULE_TEST_ID);

      expect(outlined.style.outlineStyle).not.toBe('');
    });

    it('removes the outline when then told to focus nothing', () => {
      focusModules([]);

      const outlined = screen.getByTestId(MODULE_TEST_ID);

      expect(outlined.style.outlineStyle).toBe('');
    });
  });

  it('switches to dark when told', () => {
    postFromEditor(DARK_MESSAGE);

    expect(readColorScheme()).toBe(DARK_SCHEME);
  });

  it('ignores a message from any origin but the platform', () => {
    postFromEditor(DARK_MESSAGE, { origin: MOCK_OTHER_ORIGIN });

    expect(readColorScheme()).not.toBe(DARK_SCHEME);
  });

  it('ignores a message from a window other than its parent', () => {
    postFromEditor(DARK_MESSAGE, { source: window });

    expect(readColorScheme()).not.toBe(DARK_SCHEME);
  });

  it('stops listening once unmounted', () => {
    rendered.unmount();
    postFromEditor(DARK_MESSAGE);

    expect(readColorScheme()).not.toBe(DARK_SCHEME);
  });
});
