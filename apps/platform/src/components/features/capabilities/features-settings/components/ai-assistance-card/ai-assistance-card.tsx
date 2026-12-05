'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { Card } from '@platform/components/shared/card';
import { Icon } from '@platform/components/shared/icon';
import { useSettingsFormState } from '@platform/context/settings-form-provider';
import type { TUsageReading } from '@platform/utils/usage-summary/usage-summary';
import { ICONS } from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  type TAiAssistanceMode,
} from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { aiAssistanceCardVariants } from './ai-assistance-card-variants';
import { AiAssistCount } from './components/ai-assist-count/ai-assist-count';
import { AiAssistanceModeOption } from './components/ai-assistance-mode-option/ai-assistance-mode-option';

const AI_ASSISTANCE_RULES = ['fillsEmpty', 'marksSuggested', 'covers'] as const;

export type TAiAssistanceCardProps = {
  mode: TAiAssistanceMode;
  onModeChange: (mode: TAiAssistanceMode) => void;
  assists: TUsageReading;
  plansHref?: string;
};

export const AiAssistanceCard = ({
  mode,
  onModeChange,
  assists,
  plansHref,
}: TAiAssistanceCardProps) => {
  const t = useTranslations('featuresSettings.aiAssistance');
  const { isArchived, isPending } = useSettingsFormState();
  const titleId = useId();
  const { body, options, rules, rule, ruleIcon } = aiAssistanceCardVariants();

  return (
    <Card>
      <Card.Header
        title={t('title')}
        titleId={titleId}
        supportingText={t('description')}
      />
      <Card.Body className={body()}>
        <RadioGroup
          aria-labelledby={titleId}
          value={mode}
          onValueChange={(value) => onModeChange(value as TAiAssistanceMode)}
          disabled={isArchived || isPending}
          className={options()}
        >
          {Object.values(AI_ASSISTANCE_MODE).map((option) => (
            <AiAssistanceModeOption
              key={option}
              mode={option}
              isSelected={mode === option}
            />
          ))}
        </RadioGroup>
        <ul aria-label={t('rulesLabel')} className={rules()}>
          {AI_ASSISTANCE_RULES.map((key) => (
            <li key={key} className={rule()}>
              <Icon name={ICONS.TICK} className={ruleIcon()} />
              <span>{t(`rules.${key}`)}</span>
            </li>
          ))}
        </ul>
        <AiAssistCount reading={assists} plansHref={plansHref} />
      </Card.Body>
    </Card>
  );
};
