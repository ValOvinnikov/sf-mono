'use client';

import { useSettingsForm } from '@platform/components/shared/settings-form-shell';
import type {
  TAnalyticsFieldErrorReason,
  TFeaturesFieldErrorReason,
} from '@platform/constants/settings-features';
import { useToast } from '@platform/context/toast-provider';
import type { TFeaturesFormValues } from '@platform/utils/analytics-draft/analytics-draft';
import type { TFieldErrors } from '@shinefold/config';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  countFeaturesFormChanges,
  submitFeaturesForm,
  type TFeaturesFormResult,
} from './submit-features-form';
import { useFeaturesDraftFields } from './use-features-draft-fields';

type TUseFeaturesFormArgs = {
  tenantId: string;
  initialValues: TFeaturesFormValues;
  savedAt?: Date;
  archivedAt?: Date;
  analyticsIdFieldId: string;
};

export const useFeaturesForm = ({
  tenantId,
  initialValues,
  savedAt,
  archivedAt,
  analyticsIdFieldId,
}: TUseFeaturesFormArgs) => {
  const t = useTranslations('featuresSettings');
  const toast = useToast();
  const router = useRouter();
  const [analyticsFieldErrors, setAnalyticsFieldErrors] = useState<
    TFieldErrors<'analyticsId', TAnalyticsFieldErrorReason>
  >({});
  const [featuresFieldErrors, setFeaturesFieldErrors] = useState<
    TFieldErrors<'consentBannerEnabled', TFeaturesFieldErrorReason>
  >({});

  const clearFieldErrors = () => {
    setAnalyticsFieldErrors({});
    setFeaturesFieldErrors({});
  };

  const settings = useSettingsForm<TFeaturesFormValues, TFeaturesFormResult>({
    initialValues,
    archivedAt,
    invalidControls: () => ({
      ids: analyticsFieldErrors.analyticsId ? [analyticsIdFieldId] : [],
    }),
    onDiscard: clearFieldErrors,
    onSubmit: (values): Promise<TFeaturesFormResult> => {
      const { savedValues, setSavedValues } = settings;
      return submitFeaturesForm({
        tenantId,
        values,
        savedValues,
        setSavedValues,
        setAnalyticsFieldErrors,
        setFeaturesFieldErrors,
      });
    },
    onSuccess: () => {
      toast.success({ message: t('alertSuccess') });
      router.refresh();
    },
    countChanges: countFeaturesFormChanges,
    draft: {
      tenantId,
      page: 'features',
      savedAt,
      fields: useFeaturesDraftFields(),
    },
  });

  return {
    ...settings,
    analyticsFieldErrors,
    featuresFieldErrors,
    clearFieldErrors,
  };
};
