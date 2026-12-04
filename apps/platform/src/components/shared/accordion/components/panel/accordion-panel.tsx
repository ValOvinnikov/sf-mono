import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { AccordionContext } from '@platform/components/shared/accordion/accordion-context';
import { accordionVariants } from '@platform/components/shared/accordion/accordion-variants';
import type { IWithClassName } from '@shinefold/config/types';
import { useContext, type ReactNode } from 'react';

export type TAccordionPanelProps = IWithClassName & {
  children: ReactNode;
};

export const AccordionPanel = ({
  children,
  className,
}: TAccordionPanelProps) => {
  const { variant } = useContext(AccordionContext);
  const { panel, panelContent } = accordionVariants({ variant });

  return (
    <BaseAccordion.Panel className={panel()}>
      <div className={panelContent({ class: className })}>{children}</div>
    </BaseAccordion.Panel>
  );
};
