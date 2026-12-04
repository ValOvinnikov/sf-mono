import type { TFieldImagesResult } from '@platform/server/content/media/get-field-images-action';
import type { TListMediaResult } from '@platform/server/content/media/list-media-action';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import {
  MOCK_MEDIA_ALT_TEXT,
  mockMediaGridTile,
  mockMediaLibrary,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import { mockMediaUploadLimits } from '@platform/testing/media/storage';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { omit } from 'remeda';

export const mockMediaTileWithAltText = (): TMediaTile =>
  mockMediaTile({ altText: { [LOCALE_ISO_CODES.EN]: MOCK_MEDIA_ALT_TEXT } });

export const mockFieldImagesResult = ({
  images,
  askedIds,
}: {
  images: TMediaTile[];
  askedIds: string[];
}): TFieldImagesResult => ({ isLoaded: true, askedIds, images });

export const mockPickerListing = (tiles: TMediaTile[]): TListMediaResult => ({
  isLoaded: true,
  canUpgrade: false,
  ...omit(
    mockMediaLibrary({
      tiles: tiles.map((tile) => mockMediaGridTile(tile)),
      uploadLimits: mockMediaUploadLimits(),
    }),
    ['openImage'],
  ),
});
