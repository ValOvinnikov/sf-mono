'use client';

import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { MenuLinkReporter } from '../menu-link-reporter/menu-link-reporter';

import { menuEntryPanelVariants } from './menu-entry-panel-variants';

type TMenuEntryPanelProps = {
  linkId: TMaybeUndefined<string>;
  fields: ReactNode;
  revealPath: TMaybeUndefined<TContentPath>;
  subItems: TMaybeUndefined<ReactNode>;
};

export const MenuEntryPanel = ({
  linkId,
  fields,
  revealPath,
  subItems,
}: TMenuEntryPanelProps) => {
  const t = useTranslations('navigationEditor');
  const { root, under, heading } = menuEntryPanelVariants();

  return (
    <div className={root()}>
      {fields}
      {linkId && (
        <InPlaceDocument documentId={linkId} revealPath={revealPath}>
          <MenuLinkReporter />
        </InPlaceDocument>
      )}
      {subItems && (
        <div className={under()}>
          <p className={heading()}>{t('underIt')}</p>
          {subItems}
        </div>
      )}
    </div>
  );
};
