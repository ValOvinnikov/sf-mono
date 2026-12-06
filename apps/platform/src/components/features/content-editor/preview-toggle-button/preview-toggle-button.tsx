'use client';

import { useEditorPreviewMemory } from '@platform/components/features/content-editor/editor-preview-memory';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export const PreviewToggleButton = () => {
  const t = useTranslations('contentEditor');
  const { isHidden, rememberHidden } = useEditorPreviewMemory();

  return (
    <Button
      variant={BUTTON_VARIANT.SECONDARY}
      size={SIZE.LG}
      aria-pressed={!isHidden}
      onClick={() => rememberHidden(!isHidden)}
    >
      {t('previewToggle')}
    </Button>
  );
};
