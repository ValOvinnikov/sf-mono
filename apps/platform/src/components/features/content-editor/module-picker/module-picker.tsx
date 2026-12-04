'use client';

import { LibraryPanel } from '@platform/components/features/content-editor/module-picker/components/library-panel/library-panel';
import { NewModulePanel } from '@platform/components/features/content-editor/module-picker/components/new-module-panel/new-module-panel';
import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { ViewTabs } from '@platform/components/shared/view-tabs';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { MODULE_PICKER_VIEWS } from '@platform/constants/view-tabs';
import { ALERT_TYPE, ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { modulePickerVariants } from './module-picker-variants';
import { useLibraryModules } from './use-library-modules';
import {
  type TModulePickerChoice,
  type TModulePickerScope,
  useModulePicker,
} from './use-module-picker';

const [, LIBRARY_VIEW] = MODULE_PICKER_VIEWS;

const NO_IDS: ReadonlySet<string> = new Set();

export type TModulePickerProps = {
  isOpen: boolean;
  onClose: () => void;
  acceptedTypes: readonly string[];
  library?: { excludedIds: ReadonlySet<string> };
  scope: TModulePickerScope;
  onAdd: (choice: TModulePickerChoice) => void;
};

export const ModulePicker = ({
  isOpen,
  onClose,
  acceptedTypes,
  library: librarySource,
  scope,
  onAdd,
}: TModulePickerProps) => {
  const t = useTranslations('modulePicker');
  const panelRef = useRef<HTMLDivElement>(null);
  const { tabs, isLibrary, picked, failure, isPending, ...picker } =
    useModulePicker({ onAdd, onClose, scope });
  const library = useLibraryModules(isOpen && Boolean(librarySource), {
    types: acceptedTypes,
    excludedIds: librarySource?.excludedIds ?? NO_IDS,
  });
  const placedOnceTypes = scope.placedOnceTypes ?? NO_IDS;
  const { closeButton, panel } = modulePickerVariants();
  const tabList = tabs.tabsProps.tabs.map((tab) =>
    tab.view === LIBRARY_VIEW && library.modules
      ? { ...tab, label: t('libraryTab', { count: library.modules.length }) }
      : tab,
  );

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && picker.close()}
      isPending={isPending}
      heading={{ title: scope.pageTitle ? t('title') : t('newModuleTitle') }}
      popup={{
        isWide: true,
        initialFocus: () =>
          panelRef.current?.querySelector<HTMLElement>(
            `[role="${ARIA_ROLE.RADIO}"]`,
          ) ?? true,
      }}
      footer={
        <>
          <Button
            variant={BUTTON_VARIANT.SECONDARY}
            isDisabled={isPending}
            onClick={picker.close}
          >
            {t('cancel')}
          </Button>
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            isAriaDisabled={!picked.name}
            isPending={isPending}
            pendingLabel={t('adding')}
            onClick={picker.add}
          >
            {picked.name ? t('add', { name: picked.name }) : t('addSection')}
          </Button>
        </>
      }
    >
      <IconSoloButton
        ariaLabel={t('close')}
        icon={ICONS.X}
        onClick={picker.close}
        isDisabled={isPending}
        className={closeButton()}
      />
      {librarySource && (
        <ViewTabs {...tabs.tabsProps} tabs={tabList} ariaLabel={t('source')} />
      )}
      {failure && <Alert type={ALERT_TYPE.ERROR} description={failure} />}
      <div
        ref={panelRef}
        {...(librarySource && tabs.panelProps(tabs.view))}
        className={panel()}
      >
        {isLibrary ? (
          <LibraryPanel
            library={library}
            pickedId={picked.moduleId}
            placedOnceTypes={placedOnceTypes}
            onPick={picker.pickModule}
          />
        ) : (
          <NewModulePanel
            context={scope.context}
            acceptedTypes={acceptedTypes}
            pickedType={picked.type}
            placedOnceTypes={placedOnceTypes}
            onPick={picker.pickType}
          />
        )}
      </div>
    </Dialog>
  );
};
