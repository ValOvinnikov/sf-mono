import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { UsageMeter } from '@platform/components/shared/usage-meter';
import { AI_ASSIST_COUNT_TEST_ID } from '@platform/constants/ai-assistance';
import { allowanceResetsOn } from '@platform/utils/allowance-resets-on/allowance-resets-on';
import { usageMeterTone } from '@platform/utils/usage-meter-tone/usage-meter-tone';
import {
  toUsageSummary,
  type TUsageReading,
} from '@platform/utils/usage-summary/usage-summary';
import { SIZE } from '@shinefold/config';
import { useFormatter, useTranslations } from 'next-intl';

import { aiAssistCountVariants } from './ai-assist-count-variants';

export type TAiAssistance = {
  assists: TUsageReading;
  plansHref?: string;
};

export type TAiAssistCountProps = {
  aiAssistance: TAiAssistance;
};

export const AiAssistCount = ({ aiAssistance }: TAiAssistCountProps) => {
  const t = useTranslations('featuresSettings.aiAssistance');
  const format = useFormatter();
  const { assists, plansHref } = aiAssistance;
  const { allowance: total } = assists;
  const { shown, left, level } = toUsageSummary(assists);
  const { root, top, label, remaining } = aiAssistCountVariants();

  return (
    <div data-testid={AI_ASSIST_COUNT_TEST_ID} className={root()}>
      <div className={top()}>
        <span className={label()}>{t('countLabel')}</span>
        <Text as="span" variant="meta" className={remaining()}>
          {t('countLeft', {
            left,
            total,
            date: allowanceResetsOn(format),
          })}
        </Text>
      </div>
      <UsageMeter
        value={shown}
        max={total}
        aria={{ label: t('meterLabel', { used: shown, total }) }}
        tone={usageMeterTone({ level, isMonthly: true, isPaused: false })}
        size={SIZE.SM}
      />
      <Text as="span" variant="meta">
        {t('countHint')}{' '}
        {plansHref && <TextLink href={plansHref}>{t('plansLink')}</TextLink>}
      </Text>
    </div>
  );
};
