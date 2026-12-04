'use client';

import { useMediaReplaceContext } from '@platform/components/features/content-editor/media/media-detail-panel/media-replace-provider';
import { MediaUploadInput } from '@platform/components/features/content-editor/media/media-upload-input';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { MEDIA_REPLACE_INPUT_TEST_ID } from '@platform/constants/media';
import { useTranslations } from 'next-intl';
import { useRef, type ChangeEvent } from 'react';

export const ReplaceAction = () => {
  const t = useTranslations('contentEditor.media');
  const { isReplacing, replaceFile } = useMediaReplaceContext();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChosen = (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (file) void replaceFile(file);
  };

  return (
    <>
      <Button
        variant={BUTTON_VARIANT.SECONDARY}
        isAriaDisabled={isReplacing}
        onClick={() => inputRef.current?.click()}
      >
        {t('replace')}
      </Button>
      <MediaUploadInput
        inputRef={inputRef}
        onChange={handleChosen}
        isMultiple={false}
        dataTestId={MEDIA_REPLACE_INPUT_TEST_ID}
      />
    </>
  );
};
