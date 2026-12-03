'use client';

import { useEditorImages } from '@platform/components/features/content-editor/media/editor-images-provider';
import { MediaGrid } from '@platform/components/features/content-editor/media/media-grid';
import { useMediaGridUpload } from '@platform/components/features/content-editor/media/use-media-grid-upload';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { Spinner } from '@platform/components/shared/spinner';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { INPUT_TYPE } from '@platform/constants/input-type';
import {
  ACCEPTED_MEDIA_TYPES,
  MEDIA_UPLOAD_INPUT_TEST_ID,
} from '@platform/constants/media';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { mediaPickerVariants } from './media-picker-variants';
import { useMediaPickerFocus } from './use-media-picker-focus';
import { useMediaPickerListing } from './use-media-picker-listing';

export type TMediaPickerProps = {
  isOpen: boolean;
  onClose: () => void;
  onChoose: (image: TMediaTile) => void;
};

export const MediaPicker = ({
  isOpen,
  onClose,
  onChoose,
}: TMediaPickerProps) => {
  const t = useTranslations('contentEditor.mediaPicker');
  const { tenantId, rememberImage } = useEditorImages();
  const storageNoteId = useId();
  const [pickedId, setPickedId] = useState<TMaybeUndefined<string>>();
  const { listing, query, isPending, changeQuery, reload } =
    useMediaPickerListing(isOpen);
  const loaded = listing?.result.isLoaded ? listing.result : undefined;
  const tiles = loaded?.tiles ?? [];
  const findSearchInput = useMediaPickerFocus(isOpen && Boolean(loaded));

  const close = () => {
    setPickedId(undefined);
    onClose();
  };

  const choose = (image: TMediaTile) => {
    rememberImage(image);
    onChoose(image);
    close();
  };

  const chooseId = (id: TMaybeUndefined<string>) => {
    const tile = tiles.find((candidate) => candidate.id === id);
    if (tile) choose(tile);
  };

  const chooseUploaded = async (assetId: string) => {
    reload();
    const result = await getFieldImagesAction({
      tenantId,
      referenceIds: [assetId],
    });
    const [image] = result.isLoaded ? result.images : [];
    if (image) choose(image);
  };

  const { gridUpload, inputRef, handleChosen } = useMediaGridUpload(
    loaded?.uploadLimits,
    {
      isStorageFull: false,
      storageNoteId,
      canUpgrade: loaded?.canUpgrade ?? false,
    },
    (assetId) => void chooseUploaded(assetId),
  );
  const { status } = mediaPickerVariants();

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && close()}
      heading={{ title: t('title') }}
      popup={{ isWide: true, initialFocus: findSearchInput }}
      footer={
        <>
          <Button variant={BUTTON_VARIANT.SECONDARY} onClick={close}>
            {t('cancel')}
          </Button>
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            isAriaDisabled={!pickedId}
            onClick={() => chooseId(pickedId)}
          >
            {t('choose')}
          </Button>
        </>
      }
    >
      {loaded && (
        <MediaGrid
          tiles={tiles}
          total={loaded.total}
          totalPages={loaded.totalPages}
          listQuery={query}
          upload={gridUpload}
          choice={{
            label: t('title'),
            pickedId,
            isPending,
            onQuery: changeQuery,
            onPick: setPickedId,
            onChoose: chooseId,
          }}
        />
      )}
      {!loaded && (
        <div className={status()}>
          {listing && !isPending ? (
            <>
              <Text variant="supporting">{t('loadFailed')}</Text>
              <Button variant={BUTTON_VARIANT.SECONDARY} onClick={reload}>
                {t('retry')}
              </Button>
            </>
          ) : (
            <Spinner label={t('loading')} />
          )}
        </div>
      )}
      {gridUpload && (
        <input
          ref={inputRef}
          type={INPUT_TYPE.FILE}
          multiple={true}
          accept={ACCEPTED_MEDIA_TYPES.join(',')}
          hidden={true}
          onChange={handleChosen}
          data-testid={MEDIA_UPLOAD_INPUT_TEST_ID}
        />
      )}
    </Dialog>
  );
};
