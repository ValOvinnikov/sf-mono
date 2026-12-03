'use client';

import { FIELD_IMAGE_STATUS } from '@platform/constants/media';
import {
  getFieldImagesAction,
  type TFieldImagesResult,
} from '@platform/server/content/media/get-field-images-action';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { pickImageAssetIds } from '@platform/utils/image-asset-ids/image-asset-ids';
import { hasLength } from '@shinefold/utils/primitives';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { useEffect, useState } from 'react';
import { indexBy } from 'remeda';

export type TFieldImageState =
  | { status: typeof FIELD_IMAGE_STATUS.FOUND; image: TMediaTile }
  | {
      status:
        | typeof FIELD_IMAGE_STATUS.LOADING
        | typeof FIELD_IMAGE_STATUS.DELETED
        | typeof FIELD_IMAGE_STATUS.FAILED;
    };

type TKnownImages = {
  askedIds: ReadonlySet<string>;
  images: Readonly<Record<string, TMediaTile>>;
  hasFailed: boolean;
};

export const useFieldImageLookup = (
  tenantId: string,
  initialDocument: unknown,
) => {
  const [assetIds] = useState(() =>
    pickImageAssetIds(collectReferenceIds(initialDocument)),
  );
  const [attempt, setAttempt] = useState(0);
  const [known, setKnown] = useState<TKnownImages>({
    askedIds: new Set(),
    images: {},
    hasFailed: false,
  });

  useEffect(() => {
    if (!hasLength(assetIds)) return;

    let isCurrent = true;
    void getFieldImagesAction({ tenantId, referenceIds: assetIds })
      .catch((): TFieldImagesResult => ({ isLoaded: false }))
      .then((result) => {
        if (!isCurrent) return;
        setKnown(({ askedIds, images }) =>
          result.isLoaded
            ? {
                askedIds: new Set(result.askedIds),
                images: {
                  ...indexBy(result.images, ({ id }) => id),
                  ...images,
                },
                hasFailed: false,
              }
            : { askedIds, images, hasFailed: true },
        );
      });

    return () => {
      isCurrent = false;
    };
  }, [tenantId, assetIds, attempt]);

  const imageOf = (assetId: string): TFieldImageState => {
    const image = known.images[assetId];
    if (image) return { status: FIELD_IMAGE_STATUS.FOUND, image };
    if (known.askedIds.has(assetId))
      return { status: FIELD_IMAGE_STATUS.DELETED };

    return known.hasFailed
      ? { status: FIELD_IMAGE_STATUS.FAILED }
      : { status: FIELD_IMAGE_STATUS.LOADING };
  };

  const rememberImage = (image: TMediaTile) =>
    setKnown((current) => ({
      ...current,
      images: { ...current.images, [image.id]: image },
    }));

  const retryLookup = () => {
    setKnown((current) => ({ ...current, hasFailed: false }));
    setAttempt((count) => count + 1);
  };

  return { imageOf, rememberImage, retryLookup };
};
