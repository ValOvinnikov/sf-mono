import { useViewTabs } from '@platform/components/shared/view-tabs';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  MODULE_PICKER_REFUSAL,
  type TModulePickerRefusal,
} from '@platform/constants/module-picker';
import { MODULE_PICKER_VIEWS } from '@platform/constants/view-tabs';
import type { TCreateModuleResult } from '@platform/server/content/create-module-action';
import type { TLibraryModule } from '@platform/server/content/list-library-modules-action';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { REFUSAL_KEYS } from '@platform/utils/use-new-content-document/use-new-content-document';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import {
  ACTION_OUTCOME,
  isOutcomeRefused,
  isOutcomeSuccess,
} from '@shinefold/config';
import type { TModuleType } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';

import { useModulePickerActions } from './module-picker-actions-context';

const [NEW_MODULE_VIEW, LIBRARY_VIEW] = MODULE_PICKER_VIEWS;

const PICKER_REFUSAL_KEYS = {
  ...REFUSAL_KEYS,
  [MODULE_PICKER_REFUSAL.LOCKED]: 'refusal.LOCKED',
} as const satisfies Record<TModulePickerRefusal, string>;

export type TModulePickerChoice = { id: string; type: TModuleType };

export type TModulePickerScope = {
  context: TContentModelContext;
  pageTitle?: string;
  placedOnceTypes?: ReadonlySet<string>;
  rememberReferences?: (candidates: readonly TReferenceCandidate[]) => void;
};

type TModulePickerHandlers = {
  onAdd: (choice: TModulePickerChoice) => void;
  onClose: () => void;
  scope: TModulePickerScope;
};

export const useModulePicker = ({
  onAdd,
  onClose,
  scope: { pageTitle, rememberReferences },
}: TModulePickerHandlers) => {
  const t = useTranslations('modulePicker');
  const { createModule } = useModulePickerActions();
  const { kindOf, titleOf } = useReferenceCopy();
  const tabs = useViewTabs({ isTabbed: true, views: MODULE_PICKER_VIEWS });
  const [pickedType, setPickedType] = useState<TMaybeUndefined<TModuleType>>();
  const [pickedModule, setPickedModule] =
    useState<TMaybeUndefined<TLibraryModule>>();
  const [failure, setFailure] = useState<TMaybeUndefined<string>>();
  const [isPending, startTransition] = useTransition();
  const isLibrary = tabs.view === LIBRARY_VIEW;
  const pickedName = isLibrary
    ? pickedModule && titleOf(pickedModule)
    : pickedType && kindOf(pickedType);

  const close = () => {
    setPickedType(undefined);
    setPickedModule(undefined);
    setFailure(undefined);
    tabs.tabsProps.onChange(NEW_MODULE_VIEW);
    onClose();
  };

  const finish = (choice: TModulePickerChoice) => {
    onAdd(choice);
    close();
  };

  const createNew = (type: TModuleType) =>
    startTransition(async () => {
      setFailure(undefined);
      const result = await createModule({ type, pageTitle }).catch(
        (): TCreateModuleResult => ({ outcome: ACTION_OUTCOME.SERVER_ERROR }),
      );

      if (isOutcomeSuccess(result)) {
        rememberReferences?.([
          {
            id: result.id,
            type,
            title: pageTitle
              ? t('moduleTitle', { type: kindOf(type), page: pageTitle })
              : kindOf(type),
            status: CONTENT_DOCUMENT_STATUS.DRAFT,
          },
        ]);
        finish({ id: result.id, type });
        return;
      }

      setFailure(
        isOutcomeRefused(result)
          ? t(PICKER_REFUSAL_KEYS[result.reason])
          : t('addFailed'),
      );
    });

  const add = () => {
    if (isLibrary && pickedModule) {
      rememberReferences?.([pickedModule]);
      finish({ id: pickedModule.id, type: pickedModule.type });
    } else if (!isLibrary && pickedType) {
      createNew(pickedType);
    }
  };

  return {
    tabs,
    isLibrary,
    picked: { type: pickedType, moduleId: pickedModule?.id, name: pickedName },
    pickType: setPickedType,
    pickModule: setPickedModule,
    failure,
    isPending,
    add,
    close,
  };
};
