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
import { Fragment, type ReactNode, useId, useState } from 'react';

import { contentDocumentCardVariants } from './content-document-card-variants';

type TContentDocumentCardProps = {
  title: string;
  fieldNames: readonly string[];
  notes?: Readonly<Record<string, string>>;
  afterField?: Readonly<Record<string, ReactNode>>;
  isCollapsible?: boolean;
};

export const ContentDocumentCard = ({
  title,
  fieldNames,
  notes,
  afterField,
  isCollapsible = false,
}: TContentDocumentCardProps) => {
  const titleId = useId();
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
        <Fragment key={name}>
          <ContentField
            path={[name]}
            notes={notes}
            titleId={isTitlingItsOnlyField ? titleId : undefined}
          />
          {afterField?.[name]}
        </Fragment>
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
          <Accordion.Trigger headingLevel={2} className={trigger()}>
            <span id={titleId}>{title}</span>
          </Accordion.Trigger>
          <Accordion.Panel className={panel()}>{cardFields}</Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Card>
  );
};
