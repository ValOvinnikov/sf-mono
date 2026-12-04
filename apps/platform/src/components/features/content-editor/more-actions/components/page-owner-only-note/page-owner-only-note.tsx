'use client';

import { Menu } from '@base-ui/react/menu';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { Text } from '@platform/components/shared/text';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

export const PageOwnerOnlyNote = () => {
  const t = useTranslations('contentEditor.ownerOnly');
  const can = useCanTakeContentAction();
  const {
    document: { _type: type },
  } = useContentDocumentForm();
  const { separator, note } = menuSurfaceVariants();
  const isLimited =
    !can(type, CONTENT_ACTION.UNPUBLISH) ||
    !can(type, CONTENT_ACTION.MOVE_TO_TRASH);

  if (isPermanentContentType(type) || !isLimited) return null;

  return (
    <>
      <Menu.Separator className={separator()} />
      <Text variant="meta" className={note()}>
        {t('pageNote')}
      </Text>
    </>
  );
};
