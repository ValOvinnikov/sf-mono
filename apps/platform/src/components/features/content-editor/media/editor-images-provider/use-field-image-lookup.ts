'use client';

import { FIELD_IMAGE_STATUS } from '@platform/constants/media';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { hasLength } from '@shinefold/utils/primitives';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { useEffect, useState } from 'react';
import { indexBy } from 'remeda';

export type TFieldImageState =
  | { status: typeof FIELD_IMAGE_STATUS.FOUND; image: TMediaTile }
  | {
      status:
        typeof FIELD_IMAGE_STATUS.LOADING | typeof FIELD_IMAGE_STATUS.DELETED;
    };

type TKnownImages = {
  askedIds: ReadonlySet<string>;
  images: Readonly<Record<string, TMediaTile>>;
};

export const useFieldImageLookup = (
  tenantId: string,
  initialDocument: unknown,
) => {
  const [referenceIds] = useState(() => collectReferenceIds(initialDocument));
  const [known, setKnown] = useState<TKnownImages>({
    askedIds: new Set(),
    images: {},
  });

  useEffect(() => {
    if (!hasLength(referenceIds)) return;

    let isCurrent = true;
    void getFieldImagesAction({ tenantId, referenceIds }).then((result) => {
      if (!isCurrent || !result.isLoaded) return;
      setKnown(({ images }) => ({
        askedIds: new Set(result.askedIds),
        images: { ...indexBy(result.images, ({ id }) => id), ...images },
      }));
    });

    return () => {
      isCurrent = false;
    };
  }, [tenantId, referenceIds]);

  const imageOf = (assetId: string): TFieldImageState => {
    const image = known.images[assetId];
    if (image) return { status: FIELD_IMAGE_STATUS.FOUND, image };

    return known.askedIds.has(assetId)
      ? { status: FIELD_IMAGE_STATUS.DELETED }
      : { status: FIELD_IMAGE_STATUS.LOADING };
  };

  const rememberImage = (image: TMediaTile) =>
    setKnown(({ askedIds, images }) => ({
      askedIds,
      images: { ...images, [image.id]: image },
    }));

  return { imageOf, rememberImage };
};
