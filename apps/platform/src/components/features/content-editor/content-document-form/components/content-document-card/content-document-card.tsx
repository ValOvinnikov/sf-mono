'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form/use-reveal-open';
import { Accordion } from '@platform/components/shared/accordion';
import { Card } from '@platform/components/shared/card';
import { ACCORDION_VARIANT } from '@platform/constants/accordion';
import {
  hasArrayGotMultipleItems,
  isUndefined,
} from '@shinefold/utils/primitives';
import { useId, useState } from 'react';

import { contentDocumentCardVariants } from './content-document-card-variants';
import { useCardSummary } from './use-card-summary';

type TContentDocumentCardProps = {
  title: string;
  fieldNames: readonly string[];
  notes?: Readonly<Record<string, string>>;
  isCollapsible?: boolean;
};

export const ContentDocumentCard = ({
  title,
  fieldNames,
  notes,
  isCollapsible = false,
}: TContentDocumentCardProps) => {
  const titleId = useId();
  const summaryId = useId();
  const summary = useCardSummary(fieldNames);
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
          notes={notes}
          titleId={isTitlingItsOnlyField ? titleId : undefined}
        />
      ))}
    </div>
  );

  if (!isCollapsible) {
    return (
      <Card>
        <Card.Header title={title} titleId={titleId} />
        <Card.Body>{cardFields}</Card.Body>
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
            summary={summary && <span id={summaryId}>{summary}</span>}
            isTitleFitted={true}
            aria-labelledby={titleId}
            aria-describedby={summary && !isOpen ? summaryId : undefined}
            className={trigger()}
          >
            <span id={titleId}>{title}</span>
          </Accordion.Trigger>
          <Accordion.Panel className={panel()}>{cardFields}</Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Card>
  );
};
