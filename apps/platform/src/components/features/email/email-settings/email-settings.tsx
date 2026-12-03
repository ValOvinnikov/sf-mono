'use client';

import { EmailEditPane } from '@platform/components/features/email/email-settings/components/email-edit-pane';
import { EmailPreviewPane } from '@platform/components/features/email/email-settings/components/email-preview-pane';
import { ItemSelect } from '@platform/components/features/email/email-settings/components/item-select';
import { LanguagePicker } from '@platform/components/shared/language-picker';
import { SettingsFormShell } from '@platform/components/shared/settings-form-shell';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import {
  EMAIL_SENDER_ITEM,
  type TEmailDraft,
  type TEmailPageItem,
} from '@platform/utils/email-draft/email-draft';
import { countCustomisedTemplates } from '@platform/utils/email-draft-changes/email-draft-changes';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  EMAIL_TEMPLATE_TYPE,
  FORM_STATUS,
  type TEmailTemplateType,
  type TLocaleIsoCode,
  type TTenantEmailBrand,
} from '@shinefold/config';
import {
  hasArrayGotMultipleItems,
  hasLength,
} from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useEmailItems } from './use-email-items';
import { useEmailSettingsDraft } from './use-email-settings-draft';

export type TEmailSettingsProps = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale' | 'archivedAt'>;
  initialDraft: TEmailDraft;
  liveLocales: TLocaleIsoCode[];
  brand: TTenantEmailBrand;
  brandName: string;
  savedAt?: Date;
};

export const EmailSettings = ({
  tenant,
  initialDraft,
  liveLocales,
  brand,
  brandName,
  savedAt,
}: TEmailSettingsProps) => {
  const { id: tenantId, locale: defaultLocale, archivedAt } = tenant;
  const t = useTranslations('emailForm');
  const [selectedItem, setSelectedItem] =
    useState<TEmailPageItem>(EMAIL_SENDER_ITEM);
  const [selectedLocale, setSelectedLocale] = useState(defaultLocale);
  const [previewTemplate, setPreviewTemplate] = useState<TEmailTemplateType>(
    EMAIL_TEMPLATE_TYPE.MAGIC_LINK,
  );
  const tabs = useViewTabs();

  const revealSenderName = () => {
    setSelectedItem(EMAIL_SENDER_ITEM);
    tabs.tabsProps.onChange('edit');
  };

  const {
    values: draft,
    setValues: setDraft,
    savedValues: saved,
    status,
    form,
    senderFieldIds,
    senderFieldErrors,
    setSenderFieldErrors,
    revision,
  } = useEmailSettingsDraft({
    tenantId,
    initialDraft,
    liveLocales,
    savedAt,
    archivedAt,
    revealSenderName,
  });

  const selectItem = (item: TEmailPageItem) => {
    setSelectedItem(item);
    if (item !== EMAIL_SENDER_ITEM) setPreviewTemplate(item);
  };

  const items = useEmailItems({ saved, draft, locale: selectedLocale });

  return (
    <SettingsFormShell
      title={t('pageHeading')}
      description={t('pageSubtitle')}
      form={form}
      errorTitle={
        status === FORM_STATUS.ERROR &&
        !hasLength(Object.keys(senderFieldErrors))
          ? t('alertError')
          : undefined
      }
      layout={{ isWide: true }}
      headerActions={
        <>
          <ItemSelect
            items={items}
            selected={selectedItem}
            onSelect={selectItem}
            label={t('editingLabel')}
          />
          {hasArrayGotMultipleItems(liveLocales) && (
            <LanguagePicker
              locales={liveLocales}
              defaultLocale={defaultLocale}
              value={selectedLocale}
              onChange={setSelectedLocale}
              countCustomised={(locale) =>
                countCustomisedTemplates(draft, locale)
              }
            />
          )}
        </>
      }
    >
      <ViewSplit
        tabs={tabs}
        edit={
          <EmailEditPane
            selection={{ item: selectedItem, locale: selectedLocale }}
            defaultLocale={defaultLocale}
            draft={{ values: draft, saved, revision }}
            senderFields={{ ids: senderFieldIds, errors: senderFieldErrors }}
            onSenderChange={(sender) => {
              setSenderFieldErrors({});
              setDraft((prev) => ({ ...prev, sender }));
            }}
            onDraftChange={setDraft}
          />
        }
        preview={
          <EmailPreviewPane
            tenantId={tenantId}
            draft={draft}
            templateType={previewTemplate}
            locale={selectedLocale}
            defaultLocale={defaultLocale}
            brand={brand}
            brandName={brandName}
          />
        }
      />
    </SettingsFormShell>
  );
};
