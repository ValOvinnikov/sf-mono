'use client';

import { Checkbox } from '@platform/components/shared/checkbox';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import type { TContentRule } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

type TLinkAddress = {
  url: string;
  setUrl: (url: string) => void;
  openInNewTab: boolean;
  setOpenInNewTab: (openInNewTab: boolean) => void;
  urlProblem: TMaybeUndefined<TContentRule>;
};

export type TRichTextLinkAddressPanelProps = {
  address: TLinkAddress;
};

export const RichTextLinkAddressPanel = ({
  address: { url, setUrl, openInNewTab, setOpenInNewTab, urlProblem },
}: TRichTextLinkAddressPanelProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const tRules = useTranslations('contentModel.rules');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  return (
    <>
      <FormField
        label={t('targets.ADDRESS')}
        hint={t('addressHint')}
        error={urlProblem && tRules(urlProblem)}
      >
        <TextInput
          ref={inputRef}
          type={TEXT_INPUT_TYPE.URL}
          value={url}
          onChange={setUrl}
        />
      </FormField>
      <Checkbox
        isChecked={openInNewTab}
        onCheckedChange={setOpenInNewTab}
        label={t('openInNewTab')}
      />
    </>
  );
};
