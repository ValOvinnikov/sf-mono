import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import type { TGuideAddRow } from '@platform/utils/use-guide-add-row/use-guide-add-row';
import { useTranslations } from 'next-intl';

export type TGuideTitleBoxProps = {
  label: string;
  addRow: TGuideAddRow;
};

export const GuideTitleBox = ({
  label,
  addRow: { value, error, inputRef, onChange, onKeyDown, onPaste },
}: TGuideTitleBoxProps) => {
  const t = useTranslations('guide');

  return (
    <FormField label={label} hint={t('addHint')} error={error}>
      <TextInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
      />
    </FormField>
  );
};
