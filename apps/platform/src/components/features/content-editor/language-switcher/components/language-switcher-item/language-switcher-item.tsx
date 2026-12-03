'use client';

import { Menu } from '@base-ui/react/menu';
import { Icon } from '@platform/components/shared/icon';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { languageSwitcherItemVariants } from './language-switcher-item-variants';

export type TLanguageSwitcherItemProps = {
  language: TLocaleIsoCode;
  descriptions: readonly string[];
};

export const LanguageSwitcherItem = ({
  language,
  descriptions,
}: TLanguageSwitcherItemProps) => {
  const tLanguage = useTranslations('languageNames');
  const nameId = useId();
  const descriptionId = useId();
  const name = tLanguage(language);
  const hasDescription = hasLength(descriptions);
  const { root, indicator, text, description } = languageSwitcherItemVariants();

  return (
    <Menu.RadioItem
      value={language}
      label={name}
      closeOnClick={true}
      aria-labelledby={nameId}
      aria-describedby={hasDescription ? descriptionId : undefined}
      className={menuSurfaceVariants().item({ class: root() })}
    >
      <Menu.RadioItemIndicator keepMounted={true} className={indicator()}>
        <Icon name={ICONS.CHECK} size={ICON_SIZE.SM} />
      </Menu.RadioItemIndicator>
      <span className={text()}>
        <span id={nameId}>{name}</span>
        {hasDescription && (
          <span id={descriptionId} className={description()}>
            {descriptions.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        )}
      </span>
    </Menu.RadioItem>
  );
};
