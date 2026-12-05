'use client';

import { NewTemplateDialog } from '@platform/components/features/content-editor/template-list-page/components/new-template-dialog/new-template-dialog';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SIZE } from '@platform/constants/icon';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import type { TTemplateCopySource } from '@platform/utils/template-list-page/template-list-page';
import { ICONS, SIZE } from '@shinefold/config';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

type TNewTemplateActionProps = {
  tenantId: string;
  listPath: string;
  copySources: TTemplateCopySource[];
};

export const NewTemplateAction = ({
  tenantId,
  listPath,
  copySources,
}: TNewTemplateActionProps) => {
  const tEditor = useTranslations('contentEditor');
  const can = useCanTakeContentAction();
  const [isOpen, setIsOpen] = useState(false);
  const kinds = TEMPLATE_KIND_TYPES.filter((type) =>
    can(type, CONTENT_ACTION.CREATE),
  );

  if (!hasArrayGotItems(kinds)) return null;

  return (
    <>
      <Button
        variant={BUTTON_VARIANT.PRIMARY}
        size={SIZE.LG}
        focusGround={FOCUS_RING_GROUND.BG}
        onClick={() => setIsOpen(true)}
      >
        <Icon name={ICONS.PLUS} size={ICON_SIZE.XL} />
        {tEditor(`sections.${CONTENT_SECTION.TEMPLATES}.newAction`)}
      </Button>
      <NewTemplateDialog
        tenantId={tenantId}
        listPath={listPath}
        kinds={kinds}
        copySources={copySources}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};
