import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { useAccordionItem } from '@platform/components/shared/accordion/accordion-context';
import { accordionVariants } from '@platform/components/shared/accordion/accordion-variants';
import {
  AccordionRowLabel,
  type TAccordionSummary,
} from '@platform/components/shared/accordion/components/row-label/accordion-row-label';
import {
  HEADING_TAGS,
  type THeadingLevel,
} from '@platform/components/shared/heading';
import { Icon } from '@platform/components/shared/icon';
import { ACCORDION_VARIANT } from '@platform/constants/accordion';
import { ICON_SIZE } from '@platform/constants/icon';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import { ICONS } from '@shinefold/config';
import { useId, type AriaAttributes, type ReactNode } from 'react';

export type TAccordionTriggerProps = {
  children: ReactNode;
  headingLevel?: Exclude<THeadingLevel, 1>;
  summary?: TAccordionSummary;
  trailing?: ReactNode;
  isTitleFitted?: boolean;
  'aria-describedby'?: AriaAttributes['aria-describedby'];
  className?: string;
};

export const AccordionTrigger = ({
  children,
  headingLevel = 3,
  summary,
  trailing,
  isTitleFitted = false,
  'aria-describedby': ariaDescribedBy,
  className,
}: TAccordionTriggerProps) => {
  const { variant, value, isOpen, registerButton } = useAccordionItem();
  const titleId = useId();
  const summaryId = useId();
  const trailingId = useId();
  const { header, trigger, chevron, rowTrailing } = accordionVariants({
    variant,
    isOpen,
  });
  const HeadingTag = HEADING_TAGS[headingLevel];
  const isRow = variant === ACCORDION_VARIANT.ROW;
  const isFoldedRow = isRow && !isOpen;
  const chevronIcon = (
    <Icon
      name={ICONS.CHEVRON_RIGHT}
      size={ICON_SIZE.MD}
      className={chevron()}
    />
  );

  return (
    <BaseAccordion.Header render={<HeadingTag />} className={header()}>
      <BaseAccordion.Trigger
        ref={(button) => registerButton(value, button)}
        aria-labelledby={isRow ? titleId : undefined}
        aria-describedby={joinIds(
          isFoldedRow && Boolean(summary?.text) && summaryId,
          isFoldedRow && Boolean(trailing) && trailingId,
          ariaDescribedBy,
        )}
        className={trigger({ class: className })}
      >
        {isRow ? (
          <>
            {chevronIcon}
            <AccordionRowLabel
              title={children}
              titleId={titleId}
              summary={summary}
              summaryId={summaryId}
              isOpen={isOpen}
              isTitleFitted={isTitleFitted}
            />
            {trailing && (
              <span id={trailingId} className={rowTrailing()}>
                {trailing}
              </span>
            )}
          </>
        ) : (
          <>
            {children}
            {chevronIcon}
          </>
        )}
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
};
