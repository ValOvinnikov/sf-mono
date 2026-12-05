import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { UsageMeter } from '@platform/components/shared/usage-meter';
import { AI_ASSIST_COUNT_TEST_ID } from '@platform/constants/ai-assistance';
import { METER_TONE } from '@platform/constants/meter';
import { DAY_MONTH_LONG_UTC } from '@platform/utils/date-format-options/date-format-options';
import {
  toUsageSummary,
  type TUsageReading,
} from '@platform/utils/usage-summary/usage-summary';
import { SIZE } from '@shinefold/config';
import { utcNextMonthStart } from '@shinefold/utils/date';
import { useFormatter, useTranslations } from 'next-intl';

import { aiAssistCountVariants } from './ai-assist-count-variants';

export type TAiAssistCountProps = {
  reading: TUsageReading;
  plansHref?: string;
};

export const AiAssistCount = ({ reading, plansHref }: TAiAssistCountProps) => {
  const t = useTranslations('featuresSettings.aiAssistance');
  const format = useFormatter();
  const { allowance: total } = reading;
  const { shown, left } = toUsageSummary(reading);
  const { root, top, label, remaining } = aiAssistCountVariants();

  return (
    <div data-testid={AI_ASSIST_COUNT_TEST_ID} className={root()}>
      <div className={top()}>
        <span className={label()}>{t('countLabel')}</span>
        <Text as="span" variant="meta" className={remaining()}>
          {t('countLeft', {
            left,
            total,
            date: format.dateTime(
              utcNextMonthStart(new Date()),
              DAY_MONTH_LONG_UTC,
            ),
          })}
        </Text>
      </div>
      <UsageMeter
        value={shown}
        max={total}
        aria={{ label: t('meterLabel', { used: shown, total }) }}
        tone={METER_TONE.BRAND}
        size={SIZE.SM}
      />
      <Text as="span" variant="hint">
        {t('countHint')}{' '}
        {plansHref && <TextLink href={plansHref}>{t('plansLink')}</TextLink>}
      </Text>
    </div>
  );
};
