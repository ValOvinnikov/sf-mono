import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_UPLOADER_NAME,
  mockMediaImageDetails,
} from '@platform/testing/media/fixtures';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import { LOCALE_ISO_CODES } from '@shinefold/config';

import { MediaDetailPanel } from './media-detail-panel';

const t = makeEnTranslator('contentEditor.media');
const MOCK_IMAGE = mockMediaImageDetails();
const MOCK_SIZE = formatByteSize(MOCK_IMAGE.sizeBytes, LOCALE_ISO_CODES.EN);
const MOCK_DATE = formatDate(MOCK_IMAGE.createdAt, LOCALE_ISO_CODES.EN);

const setup = customRender(MediaDetailPanel, { image: MOCK_IMAGE });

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
});
