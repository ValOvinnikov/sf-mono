'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { Card } from '@platform/components/shared/card';
import { Icon } from '@platform/components/shared/icon';
import { RadioRowOption } from '@platform/components/shared/radio-row-option';
import { useSettingsFormState } from '@platform/context/settings-form-provider';
import { ICONS } from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  type TAiAssistanceMode,
} from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { aiAssistanceCardVariants } from './ai-assistance-card-variants';
import {
  AiAssistCount,
  type TAiAssistance,
} from './components/ai-assist-count/ai-assist-count';

const AI_ASSISTANCE_RULES = ['fillsEmpty', 'marksSuggested', 'covers'] as const;

export type TAiAssistanceCardProps = {
  mode: TAiAssistanceMode;
  onModeChange: (mode: TAiAssistanceMode) => void;
  aiAssistance: TAiAssistance;
};

export const AiAssistanceCard = ({
  mode,
  onModeChange,
  aiAssistance,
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
          onValueChange={(next: TAiAssistanceMode) => onModeChange(next)}
          disabled={isArchived || isPending}
          className={options()}
        >
          {Object.values(AI_ASSISTANCE_MODE).map((option) => (
            <RadioRowOption
              key={option}
              value={option}
              label={t(`modeLabel.${option}`)}
              description={{ detail: t(`modeDescription.${option}`) }}
              isSelected={mode === option}
              isCompact={true}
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
        <AiAssistCount aiAssistance={aiAssistance} />
      </Card.Body>
    </Card>
  );
};
