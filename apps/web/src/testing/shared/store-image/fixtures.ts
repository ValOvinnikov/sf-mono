import {
  STARTER_PLACEHOLDER_IMAGE,
  STARTER_PLACEHOLDER_IMAGE_FILES,
} from '@shinefold/config';

const MOCK_STORE_IMAGE_ORIGIN = 'https://store.public.blob.vercel-storage.com';

export const MOCK_STARTER_ILLUSTRATION_PATH = `/starter-images/${STARTER_PLACEHOLDER_IMAGE_FILES[STARTER_PLACEHOLDER_IMAGE.ILLUSTRATION].filename}`;

export const mockStoreImageUrl = (filename = 'photo.jpg'): string =>
  `${MOCK_STORE_IMAGE_ORIGIN}/${filename}`;
