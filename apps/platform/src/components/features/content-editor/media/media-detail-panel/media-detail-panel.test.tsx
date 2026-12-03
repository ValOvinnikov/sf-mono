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
const IMAGE = mockMediaImageDetails();
const SIZE = formatByteSize(IMAGE.sizeBytes, LOCALE_ISO_CODES.EN);
const DATE = formatDate(IMAGE.createdAt, LOCALE_ISO_CODES.EN);

const setup = customRender(MediaDetailPanel, { image: IMAGE });

describe(`<${MediaDetailPanel.name}/>`, () => {
  describe('for a raster image with a known uploader', () => {
    beforeEach(() => {
      setup();
    });

    it('is the image’s details, titled by its filename', () => {
      const panel = screen.getByRole('complementary', {
        name: t('detailsLabel'),
      });
      const heading = screen.getByRole('heading', { name: IMAGE.filename });

      expect(panel).toHaveTextContent(IMAGE.filename);
      expect(heading).toBeVisible();
    });

    it('gives the image’s dimensions with its size', () => {
      const dimensions = screen.getByText(
        t('dimensions', { ...IMAGE.dimensions, size: SIZE }),
      );

      expect(dimensions).toBeVisible();
    });

    it('says when and by whom the image was uploaded', () => {
      const uploaded = screen.getByText(
        t('uploadedBy', { date: DATE, name: MOCK_MEDIA_UPLOADER_NAME }),
      );

      expect(uploaded).toBeVisible();
    });
  });

  it('gives an SVG’s size alone', () => {
    setup({ image: { ...IMAGE, isSvg: true } });

    const size = screen.getByText(t('svgSize', { size: SIZE }));

    expect(size).toBeVisible();
  });

  it('gives the date alone when the uploader is unknown', () => {
    setup({ image: { ...IMAGE, createdByName: undefined } });

    const date = screen.getByText(DATE);

    expect(date).toBeVisible();
  });
});
