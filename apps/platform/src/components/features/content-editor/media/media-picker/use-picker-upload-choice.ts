import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useRef, useState } from 'react';

export const usePickerUploadChoice = (tenantId: string, isOpen: boolean) => {
  const sessionRef = useRef(0);
  const awaitingSessionRef = useRef<TMaybeUndefined<number>>(undefined);
  const [hasChoiceFailed, setHasChoiceFailed] = useState(false);

  useEffect(() => {
    sessionRef.current += 1;
    awaitingSessionRef.current = undefined;
  }, [isOpen]);

  const expecting =
    <TArgs extends unknown[]>(start: (...args: TArgs) => void) =>
    (...args: TArgs) => {
      awaitingSessionRef.current = sessionRef.current;
      setHasChoiceFailed(false);
      start(...args);
    };

  const forgetUpload = () => {
    awaitingSessionRef.current = undefined;
    setHasChoiceFailed(false);
  };

  const chooseUploaded = async (
    assetId: string,
  ): Promise<TMaybeUndefined<TMediaTile>> => {
    const session = awaitingSessionRef.current;
    if (session !== sessionRef.current) return undefined;
    awaitingSessionRef.current = undefined;

    const result = await getFieldImagesAction({
      tenantId,
      referenceIds: [assetId],
    }).catch(() => undefined);
    if (session !== sessionRef.current) return undefined;

    const [image] = result?.isLoaded ? result.images : [];
    if (!image) setHasChoiceFailed(true);
    return image;
  };

  return { expecting, forgetUpload, chooseUploaded, hasChoiceFailed };
};
