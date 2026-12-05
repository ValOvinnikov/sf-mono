'use client';

import { ExternalLink } from '@platform/components/shared/external-link';
import { textLinkVariants } from '@platform/components/shared/text-link/text-link-variants';
import { usePathname } from '@platform/i18n/navigation';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import {
  contentEditorHref,
  contentSectionPathOf,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { sharedChangePageRowVariants } from './shared-change-page-row-variants';

type TSharedChangePageRowProps = {
  page: TSharedChangePage;
  hasKind: boolean;
};

export const SharedChangePageRow = ({
  page: { id, type, title },
  hasKind,
}: TSharedChangePageRowProps) => {
  const t = useTranslations('contentEditor.publish');
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const sectionPath = contentSectionPathOf(usePathname());
  const titleId = useId();
  const section = contentSectionOfType(type);
  const { row, title: titleSlot, kind } = sharedChangePageRowVariants();

  return (
    <li className={row()}>
      <span id={titleId} className={titleSlot()}>
        {title ?? untitledContentTitle(tEditor, tModel, type)}
      </span>
      {hasKind && (
        <span className={kind()}>
          {tModel(contentModelCopy.typeTitle(type))}
        </span>
      )}
      {section && (
        <ExternalLink
          href={contentEditorHref(sectionPath, section, id)}
          className={textLinkVariants()}
          aria={{ describedBy: titleId }}
        >
          {t('view')}
        </ExternalLink>
      )}
    </li>
  );
};
