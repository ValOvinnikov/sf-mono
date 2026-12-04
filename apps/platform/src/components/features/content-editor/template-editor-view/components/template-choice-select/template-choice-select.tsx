'use client';

import type { TTemplateOption } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import { OptionSelect } from '@platform/components/shared/option-select';
import type { TTemplateKindType } from '@platform/constants/content-section-editors';
import { useRouter } from '@platform/i18n/navigation';
import { navigateTo } from '@platform/utils/navigate-to/navigate-to';
import { useTranslations } from 'next-intl';

import { templateChoiceSelectVariants } from './template-choice-select-variants';

type TTemplateChoiceSelectProps = {
  kind: TTemplateKindType;
  currentId: string;
  templates: readonly TTemplateOption[];
};

export const TemplateChoiceSelect = ({
  kind,
  currentId,
  templates,
}: TTemplateChoiceSelectProps) => {
  const t = useTranslations('templateEditor');
  const router = useRouter();
  const copy = useTemplateKindCopy(kind);

  return (
    <div className={templateChoiceSelectVariants()}>
      <OptionSelect
        aria={{ label: t('template') }}
        value={currentId}
        onChange={(id) => {
          const template = templates.find((option) => option.id === id);
          if (template && id !== currentId) navigateTo(router, template.href);
        }}
        options={templates.map(({ id, title, useCount }) => ({
          value: id,
          label: t('templateOption', {
            title: title ?? copy.name,
            usedBy: copy.usedBy(useCount),
          }),
        }))}
      />
    </div>
  );
};
