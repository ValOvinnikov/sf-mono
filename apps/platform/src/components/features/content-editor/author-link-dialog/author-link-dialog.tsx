'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import {
  AUTHOR_LINK_ADD_ME,
  type TAuthorLinkFieldError,
} from '@platform/constants/author-link';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TAuthorLinkChoice } from '@platform/server/content/link-author-action';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AuthorOption } from './components/author-option';

export type TAuthorLinkDialogProps = {
  isOpen: boolean;
  isPending: boolean;
  prompt: TAuthorPrompt;
  nameError: TMaybeUndefined<TAuthorLinkFieldError>;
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
  const [choice, setChoice] = useState(people[0]?.id ?? AUTHOR_LINK_ADD_ME);
  const [name, setName] = useState(accountName ?? '');

  const changeName = (value: string) => {
    setName(value);
    setChoice(AUTHOR_LINK_ADD_ME);
    onNameChange();
  };

  const submit = () =>
    onContinue(choice === AUTHOR_LINK_ADD_ME ? { name } : { personId: choice });

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && onSkip()}
      isPending={isPending}
      title={t('title')}
      description={t('description')}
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
        className="flex flex-col gap-2"
      >
        {people.map(({ id, name: personName, role }) => (
          <AuthorOption
            key={id}
            value={id}
            label={personName}
            detail={role}
            isSelected={choice === id}
          />
        ))}
        <AuthorOption
          value={AUTHOR_LINK_ADD_ME}
          label={t('addMe')}
          isSelected={choice === AUTHOR_LINK_ADD_ME}
        />
      </RadioGroup>
      <FormField
        label={t('nameLabel')}
        error={nameError && t(`fieldError.${nameError}`)}
      >
        <TextInput value={name} onChange={changeName} />
      </FormField>
    </Dialog>
  );
};
