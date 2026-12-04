'use client';

import { useEditorImages } from '@platform/components/features/content-editor/media/editor-images-provider';
import { MediaGrid } from '@platform/components/features/content-editor/media/media-grid';
import { MediaUploadInput } from '@platform/components/features/content-editor/media/media-upload-input';
import { useMediaGridUpload } from '@platform/components/features/content-editor/media/use-media-grid-upload';
import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import {
  Dialog,
  type TDialogFinalFocus,
} from '@platform/components/shared/dialog';
import { useAnnounce } from '@platform/components/shared/live-region';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import { toMediaStorageSummary } from '@platform/utils/media-storage-summary/media-storage-summary';
import { ALERT_TYPE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { MediaPickerStatus } from './components/media-picker-status';
import { useMediaPickerFocus } from './use-media-picker-focus';
import { useMediaPickerListing } from './use-media-picker-listing';
import { usePickerUploadChoice } from './use-picker-upload-choice';

export type TMediaPickerProps = {
  isOpen: boolean;
  onClose: () => void;
  onChoose: (image: TMediaTile) => void;
  finalFocus: TDialogFinalFocus;
};

export const MediaPicker = ({
  isOpen,
  onClose,
  onChoose,
  finalFocus,
}: TMediaPickerProps) => {
  const t = useTranslations('contentEditor.mediaPicker');
  const tMedia = useTranslations('contentEditor.media');
  const announce = useAnnounce();
  const { tenantId, rememberImage } = useEditorImages();
  const storageNoteId = useId();
  const [pickedId, setPickedId] = useState<TMaybeUndefined<string>>();
  const { listing, query, isPending, changeQuery, reload } =
    useMediaPickerListing(isOpen);
  const loaded = listing?.result.isLoaded ? listing.result : undefined;
  const tiles = loaded?.tiles ?? [];
  const hasFailed = Boolean(listing) && !loaded && !isPending;
  const findSearchInput = useMediaPickerFocus(isOpen && !hasFailed);

  const uploadChoice = usePickerUploadChoice(tenantId, isOpen);

  const close = () => {
    setPickedId(undefined);
    uploadChoice.forgetUpload();
    onClose();
  };

  const choose = (image: TMediaTile) => {
    rememberImage(image);
    onChoose(image);
    close();
  };

  const chooseUploaded = async (assetId: string) => {
    const image = await uploadChoice.chooseUploaded(assetId);
    if (!image) return;
    announce(tMedia('uploaded', { filename: image.filename }));
    choose(image);
  };

  const chooseId = (id: TMaybeUndefined<string>) => {
    const tile = tiles.find((candidate) => candidate.id === id);
    if (tile) choose(tile);
  };

  const changePickerQuery = (changes: Partial<TMediaListQuery>) => {
    setPickedId(undefined);
    changeQuery(changes);
  };

  const { gridUpload, inputRef, handleChosen } = useMediaGridUpload(
    loaded?.uploadLimits,
    {
      isStorageFull: loaded
        ? toMediaStorageSummary(loaded.storage).isFull
        : false,
      storageNoteId,
      canUpgrade: loaded?.canUpgrade ?? false,
    },
    (assetId) => {
      reload();
      void chooseUploaded(assetId);
    },
  );

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && close()}
      heading={{ title: t('title') }}
      popup={{ isWide: true, initialFocus: findSearchInput, finalFocus }}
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
      {uploadChoice.hasChoiceFailed && (
        <Alert type={ALERT_TYPE.ERROR} description={t('uploadNotChosen')} />
      )}
      {hasFailed ? (
        <MediaPickerStatus onRetry={reload} />
      ) : (
        <MediaGrid
          tiles={tiles}
          total={loaded?.total ?? 0}
          totalPages={loaded?.totalPages ?? 0}
          isLibraryEmpty={loaded?.isLibraryEmpty ?? false}
          listQuery={query}
          upload={
            gridUpload && {
              ...gridUpload,
              onFiles: uploadChoice.expecting(gridUpload.onFiles),
            }
          }
          choice={{
            label: t('title'),
            pickedId,
            isPending,
            onQuery: changePickerQuery,
            onPick: setPickedId,
            onChoose: chooseId,
          }}
        />
      )}
      {gridUpload && (
        <MediaUploadInput
          inputRef={inputRef}
          onChange={uploadChoice.expecting(handleChosen)}
        />
      )}
    </Dialog>
  );
};
