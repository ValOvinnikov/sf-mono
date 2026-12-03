import {
  PREVIEW_HIGHLIGHT_PROPERTY,
  PREVIEW_REFRESH_INTERVAL_MS,
} from '@platform/constants/preview';
import { act, renderHook } from '@platform/testing/custom-render';
import { mockReadyDraftPreview } from '@platform/testing/draft-preview/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_URL } from '@platform/testing/tenants/fixtures';
import {
  COLOR_MODE,
  PREVIEW_FRAME_FOCUS_MODE,
  PREVIEW_FRAME_MESSAGE_TYPE,
  type TColorMode,
  type TMaybeUndefined,
} from '@shinefold/config';
import { noop } from '@shinefold/utils/primitives';

import type { MockInstance } from 'vitest';

import { usePreviewFrameMessages } from './use-preview-frame-messages';

const messagesFaker = createMockFaker(84841);

const MOCK_SITE_ORIGIN = new URL(MOCK_TENANT_URL).origin;
const MOCK_OTHER_ORIGIN = `https://${messagesFaker.internet.domainName()}`;
const MOCK_MODULE_ID = messagesFaker.string.uuid();
const MOCK_HIGHLIGHT = messagesFaker.color.rgb();
const LOADED_MESSAGE = { type: PREVIEW_FRAME_MESSAGE_TYPE.LOADED };

type THookProps = {
  colorMode: TColorMode;
  focusedModuleId: TMaybeUndefined<string>;
  savedAt: TMaybeUndefined<Date>;
};

let frame: HTMLIFrameElement;
let postMessage: MockInstance<Window['postMessage']>;
let fetchFrameUrl: ReturnType<
  typeof vi.fn<() => Promise<TMaybeUndefined<string>>>
>;

const frameWindow = () => frame.contentWindow as Window;

const setup = (initialProps: Partial<THookProps> = {}) =>
  renderHook(
    (props: THookProps) =>
      usePreviewFrameMessages({
        frameRef: { current: frame },
        siteOrigin: MOCK_SITE_ORIGIN,
        fetchFrameUrl,
        ...props,
      }),
    {
      initialProps: {
        colorMode: COLOR_MODE.LIGHT,
        focusedModuleId: undefined,
        savedAt: undefined,
        ...initialProps,
      },
    },
  );

const sendFromFrame = (origin: string, source: Window = frameWindow()) =>
  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', { origin, source, data: LOADED_MESSAGE }),
    );
  });

const messagesOfType = (type: string) =>
  postMessage.mock.calls.filter(([message]) => message.type === type);

beforeEach(() => {
  frame = document.createElement('iframe');
  document.body.append(frame);
  postMessage = vi.spyOn(frameWindow(), 'postMessage').mockImplementation(noop);
  fetchFrameUrl = vi.fn(async () => mockReadyDraftPreview().frameUrl);
  document.documentElement.style.setProperty(
    PREVIEW_HIGHLIGHT_PROPERTY,
    MOCK_HIGHLIGHT,
  );
});

afterEach(() => {
  frame.remove();
  document.documentElement.style.removeProperty(PREVIEW_HIGHLIGHT_PROPERTY);
  vi.useRealTimers();
});

describe(usePreviewFrameMessages, () => {
  it('tells the frame its colour mode and focus once the site says it has loaded', () => {
    setup({ colorMode: COLOR_MODE.DARK, focusedModuleId: MOCK_MODULE_ID });
    postMessage.mockClear();

    sendFromFrame(MOCK_SITE_ORIGIN);

    expect(postMessage).toHaveBeenCalledWith(
      {
        type: PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE,
        colorMode: COLOR_MODE.DARK,
      },
      MOCK_SITE_ORIGIN,
    );
    expect(postMessage).toHaveBeenCalledWith(
      {
        type: PREVIEW_FRAME_MESSAGE_TYPE.FOCUS,
        moduleIds: [MOCK_MODULE_ID],
        mode: PREVIEW_FRAME_FOCUS_MODE.OUTLINE,
        outlineColor: MOCK_HIGHLIGHT,
      },
      MOCK_SITE_ORIGIN,
    );
  });

  it('ignores a loaded message from another origin', () => {
    setup();
    postMessage.mockClear();

    sendFromFrame(MOCK_OTHER_ORIGIN);

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('ignores a loaded message from another window', () => {
    setup();
    postMessage.mockClear();

    sendFromFrame(MOCK_SITE_ORIGIN, window);

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('outlines a section when it opens and clears the outline when it closes', () => {
    const { rerender } = setup();
    postMessage.mockClear();

    rerender({
      colorMode: COLOR_MODE.LIGHT,
      focusedModuleId: MOCK_MODULE_ID,
      savedAt: undefined,
    });
    rerender({
      colorMode: COLOR_MODE.LIGHT,
      focusedModuleId: undefined,
      savedAt: undefined,
    });

    expect(
      messagesOfType(PREVIEW_FRAME_MESSAGE_TYPE.FOCUS).map(
        ([{ moduleIds }]) => moduleIds,
      ),
    ).toEqual([[MOCK_MODULE_ID], []]);
  });

  it('tells the frame a newly chosen colour mode', () => {
    const { rerender } = setup();
    postMessage.mockClear();

    rerender({
      colorMode: COLOR_MODE.DARK,
      focusedModuleId: undefined,
      savedAt: undefined,
    });

    expect(postMessage).toHaveBeenCalledWith(
      {
        type: PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE,
        colorMode: COLOR_MODE.DARK,
      },
      MOCK_SITE_ORIGIN,
    );
  });

  describe('after saves', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    const save = (
      rerender: (props: THookProps) => void,
      savedAt = new Date(),
    ) =>
      rerender({
        colorMode: COLOR_MODE.LIGHT,
        focusedModuleId: undefined,
        savedAt,
      });

    it('moves the frame to a freshly signed address after a save', async () => {
      const freshUrl = mockReadyDraftPreview().frameUrl;
      fetchFrameUrl.mockResolvedValueOnce(freshUrl);
      const { rerender } = setup();

      save(rerender);
      await act(() => vi.runOnlyPendingTimersAsync());

      expect(postMessage).toHaveBeenCalledWith(
        { type: PREVIEW_FRAME_MESSAGE_TYPE.REFRESH, url: freshUrl },
        MOCK_SITE_ORIGIN,
      );
    });

    it('refreshes at most once every two seconds while saves keep coming', async () => {
      const { rerender } = setup();

      save(rerender);
      await act(() => vi.advanceTimersByTimeAsync(0));
      save(rerender);
      await act(() =>
        vi.advanceTimersByTimeAsync(PREVIEW_REFRESH_INTERVAL_MS / 2),
      );
      save(rerender);
      await act(() =>
        vi.advanceTimersByTimeAsync(PREVIEW_REFRESH_INTERVAL_MS / 4),
      );

      expect(fetchFrameUrl).toHaveBeenCalledOnce();

      await act(() => vi.advanceTimersByTimeAsync(PREVIEW_REFRESH_INTERVAL_MS));

      expect(fetchFrameUrl).toHaveBeenCalledTimes(2);
    });

    it('posts no refresh when the page can no longer be previewed', async () => {
      fetchFrameUrl.mockResolvedValueOnce(undefined);
      const { rerender } = setup();

      save(rerender);
      await act(() => vi.runOnlyPendingTimersAsync());

      expect(messagesOfType(PREVIEW_FRAME_MESSAGE_TYPE.REFRESH)).toHaveLength(
        0,
      );
    });
  });

  it('asks for no address before any save', () => {
    setup();

    expect(fetchFrameUrl).not.toHaveBeenCalled();
  });
});
