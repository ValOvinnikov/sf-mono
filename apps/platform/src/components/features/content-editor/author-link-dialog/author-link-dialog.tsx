'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { contentRuleMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { FormField } from '@platform/components/shared/form-field';
import { RadioRowOption } from '@platform/components/shared/radio-row-option';
import { TextInput } from '@platform/components/shared/text-input';
import {
  AUTHOR_LINK_ADD_ME,
  AUTHOR_LINK_FIELD_ERROR,
  type TAuthorLinkFieldError,
} from '@platform/constants/author-link';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TAuthorLinkChoice } from '@platform/server/content/link-author-action';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import { PERSON_TYPE } from '@shinefold/config/constants';
import type {
  TMaybeUndefined,
  TReasonedFailure,
} from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { authorLinkDialogVariants } from './author-link-dialog-variants';

const PERSON_NAME_COPY_KEY = contentFieldCopyKey(
  PERSON_TYPE,
  contentPreviewTitlePath(PERSON_TYPE),
);

export type TAuthorLinkDialogProps = {
  isOpen: boolean;
  isPending: boolean;
  prompt: TAuthorPrompt;
  nameError: TMaybeUndefined<TReasonedFailure<TAuthorLinkFieldError>>;
  onContinue: (choice: TAuthorLinkChoice) => void;
  onNameChange: () => void;
  onSkip: () => void;
};

export const AuthorLinkDialog = ({
  isOpen,
  isPending,
  prompt: { people, accountName },
  nameError,
  onContinue,
  onNameChange,
  onSkip,
}: TAuthorLinkDialogProps) => {
  const t = useTranslations('contentList.authorLink');
  const tList = useTranslations('contentList');
  const tModel = useTranslations('contentModel');
  const nameId = useId();
  const [choice, setChoice] = useState(people[0]?.id ?? AUTHOR_LINK_ADD_ME);
  const [name, setName] = useState(accountName ?? '');

  const changeName = (value: string) => {
    setName(value);
    setChoice(AUTHOR_LINK_ADD_ME);
    onNameChange();
  };

  const nameMessage =
    nameError &&
    (nameError.reason === AUTHOR_LINK_FIELD_ERROR.NAME_REQUIRED
      ? t('fieldError.NAME_REQUIRED')
      : contentRuleMessage(
          tModel,
          PERSON_NAME_COPY_KEY,
          nameError.reason,
          nameError.values ?? {},
        ));

  const submit = () =>
    onContinue(choice === AUTHOR_LINK_ADD_ME ? { name } : { personId: choice });

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && onSkip()}
      isPending={isPending}
      heading={{ title: t('title'), description: t('description') }}
      footer={
        <>
          <Button
            variant={BUTTON_VARIANT.SECONDARY}
            isDisabled={isPending}
            onClick={() => onSkip()}
          >
            {t('notNow')}
          </Button>
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            isPending={isPending}
            pendingLabel={tList('creating')}
            onClick={submit}
          >
            {t('continue')}
          </Button>
        </>
      }
    >
      <RadioGroup
        aria-label={t('title')}
        value={choice}
        onValueChange={(value) => setChoice(String(value))}
        disabled={isPending}
        className={authorLinkDialogVariants().options()}
      >
        {people.map(({ id, name: personName, role }) => (
          <RadioRowOption
            key={id}
            value={id}
            label={personName}
            description={{ detail: role }}
            isSelected={choice === id}
          />
        ))}
        <RadioRowOption
          value={AUTHOR_LINK_ADD_ME}
          label={t('addMe')}
          description={{ describedBy: nameId }}
          isSelected={choice === AUTHOR_LINK_ADD_ME}
        />
      </RadioGroup>
      <FormField
        label={t('nameLabel')}
        error={nameMessage}
        control={{ id: nameId }}
      >
        <TextInput value={name} onChange={changeName} />
      </FormField>
    </Dialog>
  );
};
