'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form/use-reveal-open';
import { Accordion } from '@platform/components/shared/accordion';
import { Card } from '@platform/components/shared/card';
import { ACCORDION_VARIANT } from '@platform/constants/accordion';
import type { IWithChildren } from '@shinefold/config/react';
import {
  hasArrayGotMultipleItems,
  isUndefined,
} from '@shinefold/utils/primitives';
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
} from 'react';

import { contentDocumentCardVariants } from './content-document-card-variants';
import { useCardSummary } from './use-card-summary';

type TCardFooterElement = ReactElement<
  ComponentProps<typeof Card.Footer>,
  typeof Card.Footer
>;

export type TContentDocumentCardProps = Partial<IWithChildren> & {
  title: string;
  fieldNames: readonly string[];
  notes?: Readonly<Record<string, string>>;
  afterField?: Readonly<Record<string, ReactNode>>;
  isCollapsible?: boolean;
  trailing?: ReactNode;
  footer?: TCardFooterElement | false;
};

export const ContentDocumentCard = ({
  title,
  fieldNames,
  notes,
  afterField,
  isCollapsible = false,
  trailing,
  footer,
  children,
}: TContentDocumentCardProps) => {
  const titleId = useId();
  const summary = useCardSummary(fieldNames, isCollapsible);
  const [isOpen, setIsOpen] = useState(!isCollapsible);
  useRevealOpen(([name]) => {
    if (fieldNames.some((fieldName) => fieldName === name)) setIsOpen(true);
  });
  const { root, item, trigger, panel, fields } = contentDocumentCardVariants();
  const isTitlingItsOnlyField =
    isCollapsible && !hasArrayGotMultipleItems(fieldNames);
  const cardFields = (
    <div className={fields()}>
      {fieldNames.map((name) => (
        <ContentField
          key={name}
          path={[name]}
          copy={{ notes }}
          titleId={isTitlingItsOnlyField ? titleId : undefined}
          after={afterField?.[name]}
        />
      ))}
      {children}
    </div>
  );

  if (!isCollapsible) {
    return (
      <Card>
        <Card.Header title={title} titleId={titleId} />
        <Card.Body>{cardFields}</Card.Body>
        {footer}
      </Card>
    );
  }

  return (
    <Card aria-labelledby={titleId} className={root()}>
      <Accordion
        variant={ACCORDION_VARIANT.ROW}
        openValue={isOpen ? titleId : undefined}
        onOpenValueChange={(value) => setIsOpen(!isUndefined(value))}
      >
        <Accordion.Item value={titleId} className={item()}>
          <Accordion.Trigger
            headingLevel={2}
            summary={{ text: summary }}
            isTitleFitted={true}
            trailing={trailing}
            className={trigger()}
          >
            <span id={titleId}>{title}</span>
          </Accordion.Trigger>
          <Accordion.Panel className={panel()}>{cardFields}</Accordion.Panel>
        </Accordion.Item>
      </Accordion>
      {isOpen && footer}
    </Card>
  );
};
