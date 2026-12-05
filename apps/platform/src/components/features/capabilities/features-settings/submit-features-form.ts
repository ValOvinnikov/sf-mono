import type {
  TAnalyticsFieldErrorReason,
  TFeaturesFieldErrorReason,
} from '@platform/constants/settings-features';
import {
  updateAiAssistanceModeAction,
  type TUpdateAiAssistanceModeResult,
} from '@platform/server/settings-features/update-ai-assistance-mode-action';
import {
  updateAnalyticsAction,
  type TUpdateAnalyticsResult,
} from '@platform/server/settings-features/update-analytics-action';
import {
  updateFeaturesAction,
  type TUpdateFeaturesResult,
} from '@platform/server/settings-features/update-features-action';
import {
  countAnalyticsChanges,
  splitFeaturesFormValues,
  withConsentBannerForGoogleAnalytics,
  type TFeaturesFormValues,
} from '@platform/utils/analytics-draft/analytics-draft';
import { countToggleChanges } from '@platform/utils/settings-features-fields/settings-features-fields';
import {
  ACTION_OUTCOME,
  isOutcomeInvalid,
  isOutcomeSuccess,
  type TFieldErrors,
} from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

export type TFeaturesFormResult =
  | TUpdateFeaturesResult
  | TUpdateAnalyticsResult
  | TUpdateAiAssistanceModeResult;

type TSubmitFeaturesFormArgs = {
  tenantId: string;
  values: TFeaturesFormValues;
  savedValues: TFeaturesFormValues;
  setSavedValues: (values: TFeaturesFormValues) => void;
  setAnalyticsFieldErrors: (
    errors: TFieldErrors<'analyticsId', TAnalyticsFieldErrorReason>,
  ) => void;
  setFeaturesFieldErrors: (
    errors: TFieldErrors<'consentBannerEnabled', TFeaturesFieldErrorReason>,
  ) => void;
};

const countModeChanges = (
  values: TFeaturesFormValues,
  savedValues: TFeaturesFormValues,
): number => (values.aiAssistanceMode === savedValues.aiAssistanceMode ? 0 : 1);

export const countFeaturesFormChanges = (
  values: TFeaturesFormValues,
  savedValues: TFeaturesFormValues,
): number =>
  countToggleChanges(values, savedValues) +
  countAnalyticsChanges(values, savedValues) +
  countModeChanges(values, savedValues);

export const submitFeaturesForm = async ({
  tenantId,
  values,
  savedValues,
  setSavedValues,
  setAnalyticsFieldErrors,
  setFeaturesFieldErrors,
}: TSubmitFeaturesFormArgs): Promise<TFeaturesFormResult> => {
  const { features, analytics, aiAssistanceMode } =
    splitFeaturesFormValues(values);
  let saved = savedValues;

  if (countAnalyticsChanges(values, savedValues) > 0) {
    const result = await updateAnalyticsAction(tenantId, analytics);
    setAnalyticsFieldErrors(isOutcomeInvalid(result) ? result.fieldErrors : {});
    if (!isOutcomeSuccess(result)) return result;
    saved = withConsentBannerForGoogleAnalytics({ ...saved, ...analytics });
  }

  if (countToggleChanges(values, saved) > 0) {
    const result = await updateFeaturesAction(tenantId, features);
    setFeaturesFieldErrors(isOutcomeInvalid(result) ? result.fieldErrors : {});
    if (!isOutcomeSuccess(result)) {
      setSavedValues(saved);
      return result;
    }
    saved = { ...saved, ...features };
  }

  if (countModeChanges(values, saved) > 0) {
    const result = await updateAiAssistanceModeAction(
      tenantId,
      aiAssistanceMode,
    );
    if (!isOutcomeSuccess(result)) {
      setSavedValues(saved);
      return result;
    }
  }

  return toOutcome(ACTION_OUTCOME.SUCCESS);
};
