import type { TGuideSwitchField } from '@platform/constants/guide';
import { useToast } from '@platform/context/toast-provider';
import { matchGuideSettingAction } from '@platform/server/content/match-guide-setting-action';
import { guideSettingValue } from '@platform/utils/guide-setting/guide-setting';
import { isOutcomeSuccess } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import type { TGuidePageDraft } from './use-guide-page-draft';

export type TGuideDraftPage = {
  draft: TGuidePageDraft;
  defaultLanguagePage: TMaybeUndefined<TContentDocument>;
};

type TGuideSwitchesOptions = {
  tenantId: string;
  defaultLanguage: TLocaleIsoCode;
  isMultilingual: boolean;
  isReadOnly: boolean;
};

export const useGuideSwitches = ({
  tenantId,
  defaultLanguage,
  isMultilingual,
  isReadOnly,
}: TGuideSwitchesOptions) => {
  const t = useTranslations('guide');
  const tLanguage = useTranslations('languageNames');
  const toast = useToast();

  const matchTranslations = async (
    pageId: string,
    field: TGuideSwitchField,
    value: boolean,
  ) => {
    const result = await matchGuideSettingAction(
      tenantId,
      pageId,
      field,
      value,
    ).catch(() => undefined);
    if (!result || !isOutcomeSuccess(result)) {
      toast.error({ message: t('translationsFailed') });
    }
  };

  return {
    tenantId,
    isReadOnly,
    valueOf: (
      { draft, defaultLanguagePage }: TGuideDraftPage,
      field: TGuideSwitchField,
    ) => guideSettingValue(defaultLanguagePage ?? draft.document, field),
    lockReasonOf: ({ defaultLanguagePage }: TGuideDraftPage) =>
      defaultLanguagePage
        ? t('setOnLanguage', { language: tLanguage(defaultLanguage) })
        : undefined,
    change: (
      { draft }: TGuideDraftPage,
      field: TGuideSwitchField,
      value: boolean,
    ) => {
      draft.setField(field, value);
      if (isMultilingual) {
        void matchTranslations(draft.document._id, field, value);
      }
    },
  };
};

export type TGuideSwitches = ReturnType<typeof useGuideSwitches>;
