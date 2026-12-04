'use client';

import {
  ModulePicker,
  ModulePickerActionsContext,
} from '@platform/components/features/content-editor/module-picker';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SIZE } from '@platform/constants/icon';
import { useContentLanguageTag } from '@platform/context/content-language-provider';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import { useRouter } from '@platform/i18n/navigation';
import { createModuleAction } from '@platform/server/content/create-module-action';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import { navigateTo } from '@platform/utils/navigate-to/navigate-to';
import { ICONS } from '@shinefold/config';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const MODULE_TYPES = CONTENT_SECTION_EDITORS[CONTENT_SECTION.MODULES].types;

type TNewModuleActionProps = {
  tenantId: string;
  listPath: string;
  modelContext: TContentModelContext;
};

export const NewModuleAction = ({
  tenantId,
  listPath,
  modelContext,
}: TNewModuleActionProps) => {
  const tEditor = useTranslations('contentEditor');
  const router = useRouter();
  const languageTag = useContentLanguageTag();
  const can = useCanTakeContentAction();
  const [isOpen, setIsOpen] = useState(false);
  const newTypes = MODULE_TYPES.filter((type) =>
    can(type, CONTENT_ACTION.CREATE),
  );

  if (!hasArrayGotItems(newTypes)) return null;

  return (
    <ModulePickerActionsContext
      value={{
        createModule: (input) =>
          createModuleAction(tenantId, CONTENT_SECTION.MODULES, input),
      }}
    >
      <Button
        variant={BUTTON_VARIANT.PRIMARY}
        focusGround={FOCUS_RING_GROUND.BG}
        onClick={() => setIsOpen(true)}
      >
        <Icon name={ICONS.PLUS} size={ICON_SIZE.XL} />
        {tEditor(`sections.${CONTENT_SECTION.MODULES}.newAction`)}
      </Button>
      <ModulePicker
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        acceptedTypes={newTypes}
        scope={{ context: modelContext }}
        onAdd={({ id }) =>
          navigateTo(
            router,
            withContentLanguageParam(
              contentDocumentHref(listPath, id),
              languageTag,
            ),
          )
        }
      />
    </ModulePickerActionsContext>
  );
};
