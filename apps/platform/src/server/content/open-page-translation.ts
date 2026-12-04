import 'server-only';

import {
  TRANSLATION_STATE,
  type TTranslationState,
} from '@platform/constants/content-language';
import type { TContentLanguageState } from '@platform/context/content-language-provider';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { redirect } from 'next/navigation';

import type { TPageTranslations } from './load-page-translations';

export const openPageTranslation = (
  { language, versionIds, states }: TPageTranslations,
  languageState: TContentLanguageState,
  editorHref: (id: string) => string,
): TMaybeUndefined<TTranslationState> => {
  const { current, offered } = languageState;
  if (current === language || !offered.includes(language)) return undefined;

  const versionId = versionIds[current];
  if (versionId) {
    redirect(
      withContentLanguageParam(
        editorHref(versionId),
        contentLanguageTag(languageState),
      ),
    );
  }

  return states[current] ?? TRANSLATION_STATE.MISSING;
};
