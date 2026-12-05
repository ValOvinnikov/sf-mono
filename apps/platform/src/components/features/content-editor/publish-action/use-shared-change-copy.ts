import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { LINK_SET_TYPES } from '@platform/constants/link-set-sections';
import type { TSharedChange } from '@platform/server/content/publish-set/publish-set-types';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { usePublishSet } from './publish-set-context';

export const useSharedChangeCopy = (changes: readonly TSharedChange[]) => {
  const { document } = useContentDocumentForm();
  const t = useTranslations('contentEditor.publish');
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const isLinkSet = isOneOf(LINK_SET_TYPES, document._type);
  const hasCopy = Boolean(usePublishSet()?.copyForThisPage);
  const count = new Set(
    changes.flatMap(({ pages }) => pages.map(({ id }) => id)),
  ).size;
  const nameOf = ({ title, type }: TSharedChange) =>
    title ?? untitledContentTitle(tEditor, tModel, type);

  return {
    isLinkSet,
    title: isLinkSet
      ? t('linkSharedTitle', { count })
      : t(hasCopy ? 'sharedTitle' : 'sharedEverywhereTitle', { count }),
    describeChange:
      isLinkSet || hasCopy
        ? (change: TSharedChange) =>
            isLinkSet
              ? nameOf(change)
              : t('sharedUsedOn', { title: nameOf(change) })
        : undefined,
  };
};
