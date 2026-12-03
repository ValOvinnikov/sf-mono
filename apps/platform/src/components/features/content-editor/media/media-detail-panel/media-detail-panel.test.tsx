import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_STATE,
} from '@platform/constants/content-draft-save';
import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import { FOCAL_POINT_CENTRE } from '@platform/constants/focal-point';
import { MEDIA_ASSET_REFUSAL } from '@platform/constants/media';
import { updateAssetFocalPointAction } from '@platform/server/content/media/update-asset-focal-point-action';
import { act, customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  MOCK_MEDIA_UPLOADER_NAME,
  mockMediaImageDetails,
} from '@platform/testing/media/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MediaDetailPanel } from './media-detail-panel';

vi.mock(
  '@platform/server/content/media/update-asset-focal-point-action',
  () => ({
    updateAssetFocalPointAction: vi.fn(),
  }),
);

const t = makeEnTranslator('contentEditor.media');
const tFocalPoint = makeEnTranslator('contentEditor.focalPoint');
const tSaveStatus = makeEnTranslator('contentEditor.saveStatus');
const MOCK_IMAGE = mockMediaImageDetails({ focalX: 0.2, focalY: 0.4 });
const MOCK_SIZE = formatByteSize(MOCK_IMAGE.sizeBytes, LOCALE_ISO_CODES.EN);
const MOCK_DATE = formatDate(MOCK_IMAGE.createdAt, LOCALE_ISO_CODES.EN);
const MOCK_MOVED_POINT = { x: 0.21, y: 0.4 };
const IMAGE_POINT_TEXT = tFocalPoint('valueText', { x: 20, y: 40 });
const MOCK_SAVE_TIME = new Date(
  new Date(createMockFaker(8451).date.recent()).setSeconds(0, 0),
);
const SAVED_AT_TIME = new Intl.DateTimeFormat(
  LOCALE_ISO_CODES.EN,
  HOUR_MINUTE,
).format(MOCK_SAVE_TIME);
const { ARROW_RIGHT, HOME } = USER_EVENT_KEY;

const setup = customRender(MediaDetailPanel, {
  image: MOCK_IMAGE,
  tenantId: MOCK_TENANT_ID,
  isReadOnly: false,
});

const theStatus = () => screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
const thePoint = () =>
  screen.getByRole('slider', { name: tFocalPoint('label') });
const theRetry = () =>
  screen.getByRole('button', { name: tSaveStatus('retry') });
const waitFor = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe(`<${MediaDetailPanel.name}/>`, () => {
  describe('for a raster image with a known uploader', () => {
    beforeEach(() => {
      setup();
    });

    it('is the image’s details, titled by its filename', () => {
      const panel = screen.getByRole('complementary', {
        name: t('detailsLabel'),
      });
      const heading = screen.getByRole('heading', {
        name: MOCK_IMAGE.filename,
      });

      expect(panel).toHaveTextContent(MOCK_IMAGE.filename);
      expect(heading).toBeVisible();
    });

    it('gives the image’s dimensions with its size', () => {
      const dimensions = screen.getByText(
        t('dimensions', { ...MOCK_IMAGE.dimensions, size: MOCK_SIZE }),
      );

      expect(dimensions).toBeVisible();
    });

    it('says when and by whom the image was uploaded', () => {
      const uploaded = screen.getByText(
        t('uploadedBy', { date: MOCK_DATE, name: MOCK_MEDIA_UPLOADER_NAME }),
      );

      expect(uploaded).toBeVisible();
    });
  });

  it('gives an SVG’s size alone', () => {
    setup({ image: { ...MOCK_IMAGE, isSvg: true } });

    const size = screen.getByText(t('svgSize', { size: MOCK_SIZE }));

    expect(size).toBeVisible();
  });

  it('gives the date alone when the uploader is unknown', () => {
    setup({ image: { ...MOCK_IMAGE, createdByName: undefined } });

    const date = screen.getByText(MOCK_DATE);

    expect(date).toBeVisible();
  });

  describe('when the focal point moves', () => {
    let user: UserEvent;

    const moveThePoint = async () => {
      thePoint().focus();
      await user.keyboard(ARROW_RIGHT);
    };

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: MOCK_SAVE_TIME });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      vi.mocked(updateAssetFocalPointAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
      setup();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('starts from the image’s own point', () => {
      expect(thePoint()).toHaveAttribute(
        ARIA_ATTRIBUTE.VALUETEXT,
        IMAGE_POINT_TEXT,
      );
    });

    describe('a second after it stops', () => {
      beforeEach(async () => {
        await moveThePoint();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      });

      it('saves the point once', () => {
        expect(updateAssetFocalPointAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
          MOCK_MOVED_POINT,
        );
      });

      it('says when it saved', () => {
        expect(theStatus()).toHaveTextContent(
          tSaveStatus('savedChanges', { time: SAVED_AT_TIME }),
        );
      });
    });

    it('never saves while the point keeps moving', async () => {
      await moveThePoint();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS / 2);
      await moveThePoint();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS / 2);

      expect(updateAssetFocalPointAction).not.toHaveBeenCalled();
    });

    it('sends a move made during a save once that save returns', async () => {
      const { promise, resolve } = Promise.withResolvers<{
        outcome: typeof ACTION_OUTCOME.SUCCESS;
      }>();
      vi.mocked(updateAssetFocalPointAction).mockReturnValueOnce(promise);
      await moveThePoint();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

      expect(theStatus()).toHaveTextContent(
        tSaveStatus(CONTENT_DRAFT_SAVE_STATE.SAVING),
      );

      await user.keyboard(HOME);
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      await act(async () => resolve({ outcome: ACTION_OUTCOME.SUCCESS }));

      expect(updateAssetFocalPointAction).toHaveBeenCalledTimes(2);
      expect(updateAssetFocalPointAction).toHaveBeenLastCalledWith(
        MOCK_TENANT_ID,
        MOCK_IMAGE.id,
        FOCAL_POINT_CENTRE,
      );
    });

    describe('and the save fails', () => {
      beforeEach(async () => {
        vi.mocked(updateAssetFocalPointAction).mockResolvedValueOnce({
          outcome: ACTION_OUTCOME.SERVER_ERROR,
        });
        await moveThePoint();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      });

      it('says it couldn’t save and offers Retry', () => {
        expect(theStatus()).toHaveTextContent(
          tSaveStatus(CONTENT_DRAFT_SAVE_STATE.FAILED),
        );
        expect(theRetry()).toBeVisible();
      });

      it('retries by itself', async () => {
        await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

        expect(updateAssetFocalPointAction).toHaveBeenCalledTimes(2);
        expect(updateAssetFocalPointAction).toHaveBeenLastCalledWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
          MOCK_MOVED_POINT,
        );
      });

      it('saves again on Retry', async () => {
        await user.click(theRetry());

        expect(updateAssetFocalPointAction).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('when the save is refused', () => {
    let user: UserEvent;

    beforeEach(async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: MOCK_SAVE_TIME });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      vi.mocked(updateAssetFocalPointAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: MEDIA_ASSET_REFUSAL.NOT_FOUND,
      });
      setup();
      thePoint().focus();
      await user.keyboard(ARROW_RIGHT);
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('says it couldn’t save and never retries by itself', async () => {
      await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

      expect(theStatus()).toHaveTextContent(
        tSaveStatus(CONTENT_DRAFT_SAVE_STATE.FAILED),
      );
      expect(updateAssetFocalPointAction).toHaveBeenCalledOnce();
    });
  });

  describe('on a read-only site', () => {
    let user: UserEvent;

    beforeEach(() => {
      user = userEvent.setup();
      setup({ isReadOnly: true });
    });

    it('keeps the point where it is', async () => {
      thePoint().focus();

      await user.keyboard(ARROW_RIGHT);

      expect(thePoint()).toHaveAttribute(
        ARIA_ATTRIBUTE.VALUETEXT,
        IMAGE_POINT_TEXT,
      );
    });
  });
});
