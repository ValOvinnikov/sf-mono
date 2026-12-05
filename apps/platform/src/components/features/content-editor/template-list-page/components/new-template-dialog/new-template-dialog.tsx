'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { RadioRowOption } from '@platform/components/features/content-editor/radio-row-option';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { FormField } from '@platform/components/shared/form-field';
import { OptionSelect } from '@platform/components/shared/option-select';
import { TextInput } from '@platform/components/shared/text-input';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { createTemplateAction } from '@platform/server/content/create-template-action';
import type { TTemplateCopySource } from '@platform/utils/template-list-page/template-list-page';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import type { TTemplateType } from '@shinefold/config/content-model';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { newTemplateDialogVariants } from './new-template-dialog-variants';

const BLANK_START = '';

export type TNewTemplateDialogProps = {
  tenantId: string;
  listPath: string;
  kinds: readonly TTemplateType[];
  copySources: readonly TTemplateCopySource[];
  isOpen: boolean;
  onClose: () => void;
};

export const NewTemplateDialog = ({
  tenantId,
  listPath,
  kinds,
  copySources,
  isOpen,
  onClose,
}: TNewTemplateDialogProps) => {
  const t = useTranslations('templateList.new');
  const tList = useTranslations('contentList');
  const tKinds = useTranslations('templateEditor.kinds');
  const [firstKind = PAGE_TEMPLATE_TYPE] = kinds;
  const initialKind = isOneOf(kinds, PAGE_TEMPLATE_TYPE)
    ? PAGE_TEMPLATE_TYPE
    : firstKind;
  const [name, setName] = useState('');
  const [kind, setKind] = useState<TTemplateType>(initialKind);
  const [start, setStart] = useState(BLANK_START);
  const { isPending, open } = useNewContentDocument(listPath);
  const trimmed = name.trim();
  const sources = copySources.filter(({ type }) => type === kind);
  const {
    fields,
    start: startClass,
    legend,
    options,
  } = newTemplateDialogVariants();

  const reset = () => {
    setName('');
    setKind(initialKind);
    setStart(BLANK_START);
  };

  const close = () => {
    reset();
    onClose();
  };

  const chooseKind = (next: TTemplateType) => {
    setKind(next);
    setStart(BLANK_START);
  };

  const create = () =>
    open(
      () =>
        createTemplateAction(tenantId, {
          title: trimmed,
          type: kind,
          copyOfId: start || undefined,
        }),
      'createFailed',
    );

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && close()}
      isPending={isPending}
      heading={{ title: t('title'), closeLabel: t('close') }}
      footer={
        <>
          <Button
            variant={BUTTON_VARIANT.SECONDARY}
            isDisabled={isPending}
            onClick={close}
          >
            {t('cancel')}
          </Button>
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            isDisabled={!trimmed}
            isPending={isPending}
            pendingLabel={tList('creating')}
            onClick={create}
          >
            {t('createAction')}
          </Button>
        </>
      }
    >
      <div className={fields()}>
        <FormField label={t('nameLabel')}>
          <TextInput value={name} onChange={setName} />
        </FormField>
        <FormField label={t('usedForLabel')}>
          <OptionSelect<TTemplateType>
            options={kinds.map((type) => ({
              value: type,
              label: tKinds(`${type}.name`),
            }))}
            value={kind}
            onChange={chooseKind}
          />
        </FormField>
        <fieldset className={startClass()}>
          <legend className={legend()}>{t('startLabel')}</legend>
          <RadioGroup
            value={start}
            onValueChange={(value) => setStart(String(value))}
            disabled={isPending}
            className={options()}
          >
            <RadioRowOption
              value={BLANK_START}
              label={t('blank')}
              detail={t('blankDetail')}
              isSelected={start === BLANK_START}
            />
            {sources.map(({ id, title }) => (
              <RadioRowOption
                key={id}
                value={id}
                label={t('copyOf', { title })}
                detail={t('copyDetail')}
                isSelected={start === id}
              />
            ))}
          </RadioGroup>
        </fieldset>
      </div>
    </Dialog>
  );
};
