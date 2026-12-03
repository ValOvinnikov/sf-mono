'use client';

import { useMediaReplaceContext } from '@platform/components/features/content-editor/media/media-detail-panel/media-replace-provider';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { INPUT_TYPE } from '@platform/constants/input-type';
import {
  ACCEPTED_MEDIA_TYPES,
  MEDIA_REPLACE_INPUT_TEST_ID,
} from '@platform/constants/media';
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
      <input
        ref={inputRef}
        type={INPUT_TYPE.FILE}
        accept={ACCEPTED_MEDIA_TYPES.join(',')}
        hidden={true}
        onChange={handleChosen}
        data-testid={MEDIA_REPLACE_INPUT_TEST_ID}
      />
    </>
  );
};
