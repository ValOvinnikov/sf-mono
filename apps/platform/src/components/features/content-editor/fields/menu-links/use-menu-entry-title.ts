import {
  contentFieldCopyKey,
  contentModelCopy,
} from '@platform/utils/content-model-copy/content-model-copy';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import {
  COOKIE_SETTINGS_ITEM_TYPE,
  SOCIAL_PLATFORM_FIELD,
  SOCIAL_PROFILE_TYPE,
} from '@platform/utils/menu-items/footer-fields';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TContentValue } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

const PLATFORM_COPY_KEY = contentFieldCopyKey(
  SOCIAL_PROFILE_TYPE,
  SOCIAL_PLATFORM_FIELD,
);

export const useMenuEntryTitle = () => {
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  return (
    type: TMaybeUndefined<string>,
    member: TMaybeUndefined<TContentValue>,
    linkLabel: TMaybeUndefined<string>,
  ): string => {
    if (type === COOKIE_SETTINGS_ITEM_TYPE) {
      return tModel(contentModelCopy.typeTitle(type));
    }

    if (type === SOCIAL_PROFILE_TYPE) {
      const platform = member?.[SOCIAL_PLATFORM_FIELD];

      return isString(platform)
        ? tModel(contentModelCopy.option(PLATFORM_COPY_KEY, platform))
        : untitledContentTitle(tEditor, tModel, type);
    }

    return (
      linkLabel ?? untitledContentTitle(tEditor, tModel, LINK_DOCUMENT_TYPE)
    );
  };
};
