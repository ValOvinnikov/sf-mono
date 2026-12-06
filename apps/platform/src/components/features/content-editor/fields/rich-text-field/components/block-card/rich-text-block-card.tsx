'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { ContentFieldWriteContext } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-write-context';
import { RichTextBlockCardActions } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card-actions/rich-text-block-card-actions';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import type { BlockObjectRenderProps } from '@portabletext/editor';
import { Suspense, useId, useRef } from 'react';

import { richTextBlockCardVariants } from './rich-text-block-card-variants';
import { useBlockCard } from './use-block-card';

type TRichTextBlockCardProps = Pick<
  BlockObjectRenderProps,
  'attributes' | 'children' | 'node' | 'path' | 'selected'
> & { insert: TRichTextInsert };

export const RichTextBlockCard = ({
  attributes,
  children,
  node,
  path,
  selected,
  insert,
}: TRichTextBlockCardProps) => {
  const kindId = useId();
  const summaryId = useId();
  const { isReadOnly } = useRichTextInsertsContext();
  const cardRef = useRef<HTMLDivElement>(null);
  const card = useBlockCard({ member: node, path, insert, cardRef });
  const { kind, summary, message, isOpen, firstFieldId, formId, memberPath } =
    card;
  const { Form, Preview } = insert;
  const slots = richTextBlockCardVariants({
    isSelected: selected,
    hasProblem: Boolean(message),
  });

  return (
    <div {...attributes}>
      <div
        ref={cardRef}
        contentEditable={false}
        role={ARIA_ROLE.GROUP}
        aria-labelledby={joinIds(kindId, summaryId)}
        className={slots.card()}
      >
        <div className={slots.head()}>
          <div className={slots.heading()}>
            <span id={kindId} className={slots.kind()}>
              {kind}
            </span>
            <span id={summaryId} className={slots.note()}>
              {summary}
            </span>
          </div>
          {!isReadOnly && (
            <RichTextBlockCardActions card={card} hasForm={Boolean(Form)} />
          )}
        </div>
        {Preview && (
          <Suspense>
            <Preview
              member={node}
              isReadOnly={isReadOnly}
              form={{ id: formId, isOpen, toggle: card.toggle }}
              onChange={(next) => (next ? card.replace(next) : card.remove())}
              onUpdate={card.update}
            />
          </Suspense>
        )}
        {message && <p className={slots.message()}>{message}</p>}
        {isOpen && Form && (
          <div
            id={formId}
            role={ARIA_ROLE.GROUP}
            aria-labelledby={kindId}
            className={slots.form()}
          >
            <ContentFieldWriteContext
              value={(fieldPath, value) => {
                const fieldName = String(fieldPath.at(-1));
                card.update(
                  insert.toFieldUpdate?.(fieldName, value) ?? {
                    [fieldName]: value,
                  },
                );
              }}
            >
              <Form
                firstFieldId={firstFieldId}
                renderField={(fieldName) => (
                  <ContentField path={[...memberPath, fieldName]} />
                )}
              />
            </ContentFieldWriteContext>
          </div>
        )}
      </div>
      {children}
    </div>
  );
};
