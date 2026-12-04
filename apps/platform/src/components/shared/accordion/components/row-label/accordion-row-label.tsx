import { accordionVariants } from '@platform/components/shared/accordion/accordion-variants';
import { ACCORDION_VARIANT } from '@platform/constants/accordion';
import type { ReactNode } from 'react';

export type TAccordionSummary = {
  text: ReactNode;
  mark?: ReactNode;
};

export type TAccordionRowLabelProps = {
  title: ReactNode;
  titleId: string;
  summary?: TAccordionSummary;
  summaryId: string;
  isOpen: boolean;
  isTitleFitted: boolean;
};

export const AccordionRowLabel = ({
  title,
  titleId,
  summary,
  summaryId,
  isOpen,
  isTitleFitted,
}: TAccordionRowLabelProps) => {
  const { rowLabel, rowTitle, rowSummary, rowSummaryMark, rowSummaryText } =
    accordionVariants({ variant: ACCORDION_VARIANT.ROW, isTitleFitted });

  return (
    <span className={rowLabel()}>
      <span id={titleId} className={rowTitle()}>
        {title}
      </span>
      {!isOpen && summary?.text && (
        <span className={rowSummary()}>
          {summary.mark && (
            <span aria-hidden={true} className={rowSummaryMark()}>
              {summary.mark}
            </span>
          )}
          <span id={summaryId} className={rowSummaryText()}>
            {summary.text}
          </span>
        </span>
      )}
    </span>
  );
};
