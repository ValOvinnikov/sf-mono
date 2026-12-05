import { Radio } from '@base-ui/react/radio';
import type { TAiAssistanceMode } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { aiAssistanceModeOptionVariants } from './ai-assistance-mode-option-variants';

export type TAiAssistanceModeOptionProps = {
  mode: TAiAssistanceMode;
  isSelected: boolean;
};

export const AiAssistanceModeOption = ({
  mode,
  isSelected,
}: TAiAssistanceModeOptionProps) => {
  const t = useTranslations('featuresSettings.aiAssistance');
  const labelId = useId();
  const descriptionId = useId();
  const { root, dot, mark, text, label, description } =
    aiAssistanceModeOptionVariants({ isSelected });

  return (
    <Radio.Root
      value={mode}
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      className={root()}
    >
      <span aria-hidden={true} className={dot()}>
        <Radio.Indicator className={mark()} />
      </span>
      <span className={text()}>
        <span id={labelId} className={label()}>
          {t(`modeLabel.${mode}`)}
        </span>
        <span id={descriptionId} className={description()}>
          {t(`modeDescription.${mode}`)}
        </span>
      </span>
    </Radio.Root>
  );
};
