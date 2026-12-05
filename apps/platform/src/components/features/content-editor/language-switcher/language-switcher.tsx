'use client';

import { Menu } from '@base-ui/react/menu';
import { LanguageSwitcherItem } from '@platform/components/features/content-editor/language-switcher/components/language-switcher-item/language-switcher-item';
import { SpinnerSlot } from '@platform/components/features/content-editor/language-switcher/components/spinner-slot';
import { buttonVariants } from '@platform/components/shared/button/button-variants';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  TRANSLATION_STATE,
  type TTranslationState,
} from '@platform/constants/content-language';
import { ICON_SIZE } from '@platform/constants/icon';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { ICONS, SIZE } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { IWithClassName } from '@shinefold/config/types';
import {
  hasArrayGotMultipleItems,
  isString,
} from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { languageSwitcherVariants } from './language-switcher-variants';
import { useLanguageSwitch } from './use-language-switch';

const VERSION_STATE_KEYS = {
  [TRANSLATION_STATE.MISSING]: 'notTranslated',
  [TRANSLATION_STATE.IN_TRASH]: 'inTrash',
  [TRANSLATION_STATE.BEING_ADDED]: 'notTranslated',
} as const satisfies Record<TTranslationState, string>;

export type TLanguageSwitcherProps = IWithClassName & {
  descriptions?: Partial<Record<TLocaleIsoCode, string>>;
};

export const LanguageSwitcher = ({
  descriptions,
  className,
}: TLanguageSwitcherProps) => {
  const t = useTranslations('contentLanguage');
  const tLanguage = useTranslations('languageNames');
  const tLanguages = useTranslations('languagesSettings');
  const tSkeleton = useTranslations('pageSkeleton');
  const state = useContentLanguage();
  const { isPending, choose } = useLanguageSwitch();

  if (!state || !hasArrayGotMultipleItems(state.offered)) {
    return null;
  }

  const { current, defaultLanguage, offered, live, versionStates } = state;
  const currentName = tLanguage(current);
  const label = t('switcherLabel', { language: currentName });
  const { root, spinner, trigger } = languageSwitcherVariants();
  const { positioner, popup } = menuSurfaceVariants();
  const descriptionsOf = (language: TLocaleIsoCode) => {
    const versionState = versionStates?.[language];

    return [
      language === defaultLanguage && t('defaultLanguage'),
      !live.includes(language) && tLanguages('keptBadge'),
      versionState && t(VERSION_STATE_KEYS[versionState]),
      descriptions?.[language],
    ].filter(isString);
  };

  return (
    <div className={root({ class: className })}>
      <SpinnerSlot
        isPending={isPending}
        label={tSkeleton('label')}
        className={spinner()}
      />
      <Menu.Root>
        <Menu.Trigger
          aria-label={label}
          aria-busy={isPending}
          className={buttonVariants({
            variant: BUTTON_VARIANT.SECONDARY,
            size: SIZE.LG,
          }).root({ class: trigger() })}
        >
          {currentName}
          <Icon name={ICONS.CHEVRON_DOWN} size={ICON_SIZE.XS} />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner
            align="end"
            sideOffset={MENU_SIDE_OFFSET}
            className={positioner()}
          >
            <Menu.Popup aria-label={label} className={popup()}>
              <Menu.RadioGroup
                value={current}
                onValueChange={(language: TLocaleIsoCode) =>
                  choose(language, defaultLanguage)
                }
              >
                {offered.map((language) => (
                  <LanguageSwitcherItem
                    key={language}
                    language={language}
                    descriptions={descriptionsOf(language)}
                  />
                ))}
              </Menu.RadioGroup>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
};
