'use client';

import { Alert } from '@platform/components/shared/alert';
import { Card } from '@platform/components/shared/card';
import { SettingsFormShell } from '@platform/components/shared/settings-form-shell';
import {
  hasGoogleAnalyticsId,
  withConsentBannerForGoogleAnalytics,
  type TFeaturesFormValues,
} from '@platform/utils/analytics-draft/analytics-draft';
import type { TGrantAccess } from '@platform/utils/grant-target/grant-target';
import {
  SHOWN_CAPABILITY_TOGGLES,
  type TSettingsFeaturesValues,
} from '@platform/utils/settings-features-fields/settings-features-fields';
import {
  ALERT_TYPE,
  CAPABILITY,
  FORM_STATUS,
  type TCapability,
} from '@shinefold/config';
import type { TTenantEntitlements } from '@shinefold/db/utils/resolve-tenant-entitlements/resolve-tenant-entitlements';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { AiAssistanceCard } from './components/ai-assistance-card';
import type { TAiAssistance } from './components/ai-assistance-card/components/ai-assist-count/ai-assist-count';
import { AnalyticsSettingRow } from './components/analytics-setting-row';
import { CapabilityToggleRow } from './components/capability-toggle-row';
import { useFeaturesForm } from './use-features-form';

export type TFeaturesSettingsProps = {
  tenantId: string;
  entitlements: Pick<TTenantEntitlements, 'capabilities' | 'hasOwnAnalytics'>;
  grants: TGrantAccess<TCapability>;
  aiAssistance: TAiAssistance;
  initialValues: TFeaturesFormValues;
  savedAt?: Date;
  archivedAt?: Date;
};

// A locked control is only a courtesy; the Server Actions re-check the plan.
export const FeaturesSettings = ({
  tenantId,
  entitlements,
  grants,
  aiAssistance,
  initialValues,
  savedAt,
  archivedAt,
}: TFeaturesSettingsProps) => {
  const t = useTranslations('featuresSettings');
  const { capabilities: entitledCapabilities, hasOwnAnalytics } = entitlements;
  const analyticsIdFieldId = useId();
  const {
    values,
    setValues,
    status,
    form,
    analyticsFieldErrors,
    featuresFieldErrors,
    clearFieldErrors,
  } = useFeaturesForm({
    tenantId,
    initialValues,
    savedAt,
    archivedAt,
    analyticsIdFieldId,
  });

  const handleToggle = (
    field: keyof TSettingsFeaturesValues,
    checked: boolean,
  ) => {
    clearFieldErrors();
    setValues((prev) => ({ ...prev, [field]: checked }));
  };

  const consentBannerState = {
    requiredReason:
      hasOwnAnalytics && hasGoogleAnalyticsId(values)
        ? t('consentBannerRequiredNote')
        : undefined,
    error: featuresFieldErrors.consentBannerEnabled
      ? t('consentBannerRequiredError')
      : undefined,
  };

  return (
    <SettingsFormShell
      // eslint-disable-next-line shinefold-touched/prefer-shared-constant -- a message key, not POST_FIELD.HEADING
      title={t('heading')}
      description={t('description')}
      form={form}
      errorTitle={status === FORM_STATUS.ERROR ? t('alertError') : undefined}
    >
      {!values.readerAccountsEnabled && (
        <Alert type={ALERT_TYPE.INFO} description={t('readerAccountNote')} />
      )}
      <Card>
        <Card.Header title={t('capabilitiesHeading')} />
        <Card.Body>
          {SHOWN_CAPABILITY_TOGGLES.map((toggle) => {
            const { capability, field, parentField } = toggle;

            if (capability === CAPABILITY.ANALYTICS) {
              return (
                <AnalyticsSettingRow
                  key={capability}
                  draft={values}
                  hasOwnAnalytics={hasOwnAnalytics}
                  idFieldId={analyticsIdFieldId}
                  isIdInvalid={Boolean(analyticsFieldErrors.analyticsId)}
                  onChange={({ analyticsProvider, analyticsId }) => {
                    clearFieldErrors();
                    setValues((prev) =>
                      withConsentBannerForGoogleAnalytics({
                        ...prev,
                        analyticsProvider,
                        analyticsId,
                      }),
                    );
                  }}
                />
              );
            }

            return (
              <CapabilityToggleRow
                key={capability}
                toggle={toggle}
                isEntitled={entitledCapabilities.includes(capability)}
                isChecked={values[field]}
                isParentOff={!isUndefined(parentField) && !values[parentField]}
                constraint={
                  capability === CAPABILITY.CONSENT_BANNER
                    ? consentBannerState
                    : undefined
                }
                grants={grants}
                onCheckedChange={(checked) => handleToggle(field, checked)}
              />
            );
          })}
        </Card.Body>
      </Card>
      <AiAssistanceCard
        mode={values.aiAssistanceMode}
        onModeChange={(aiAssistanceMode) =>
          setValues((prev) => ({ ...prev, aiAssistanceMode }))
        }
        aiAssistance={aiAssistance}
      />
    </SettingsFormShell>
  );
};
