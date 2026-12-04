'use client';

import { ContentFieldGroup } from '@platform/components/features/content-editor/content-document-form/components/content-field-group/content-field-group';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { FIELD_KIND_COMPONENTS } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-registry';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { useRevealFocus } from '@platform/components/features/content-editor/content-document-form/use-reveal-focus';
import { useSwitchReveal } from '@platform/components/features/content-editor/content-document-form/use-switch-reveal';
import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import {
  isFieldLabelHidden,
  shownFields,
  type TGroupHeading,
} from '@platform/utils/group-field-label/group-field-label';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import {
  hasArrayGotMultipleItems,
  hasLength,
  isString,
} from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { type ReactNode, useContext } from 'react';
import { isDefined } from 'remeda';

import { ContentFieldWriteContext } from './content-field-write-context';

type TContentFieldCallerCopy = {
  hint?: string;
  notes?: Readonly<Record<string, string>>;
  isScreenReaderOnly?: boolean;
};

export type TContentFieldProps = {
  path: TContentPath;
  isUnderItsSwitch?: boolean;
  group?: TGroupHeading;
  copy?: TContentFieldCallerCopy;
  lockReason?: TMaybeUndefined<string>;
  titleId?: string;
  after?: ReactNode;
};

export const ContentField = ({
  path,
  isUnderItsSwitch = false,
  group,
  copy: { hint, notes, isScreenReaderOnly = false } = {},
  lockReason: callerLockReason,
  titleId,
  after,
}: TContentFieldProps) => {
  const state = useContentField(path);
  const { dependents, isRevealedBySwitch } = useSwitchReveal(path);
  const copy = useContentFieldCopy(state);
  const t = useTranslations('contentDocumentForm');
  const { readOnlyNoticeId, document, context } = useContentDocumentForm();
  const revealId = useRevealFocus(path);
  const write = useContext(ContentFieldWriteContext);

  if (
    !state ||
    !copy ||
    state.isHidden ||
    (isRevealedBySwitch && !isUnderItsSwitch)
  ) {
    return null;
  }

  const { at, kind, valueField, value, setValue, isReadOnly, lock, leave } =
    state;
  const lockReason = callerLockReason ?? (lock && t(`lock.${lock}`));

  if (kind === CONTENT_FIELD_KIND.GROUP) {
    const fields = getGroupFields(at.field)?.fields ?? [];
    const heading = {
      label: copy.label,
      isOnlyShownField: !hasArrayGotMultipleItems(
        shownFields(fields, { document, value, context }),
      ),
    };

    return (
      <div id={revealId}>
        <ContentFieldGroup
          copy={copy}
          lockReason={lockReason}
          onLeave={leave}
          titleId={titleId}
          isNested={hasArrayGotMultipleItems(path)}
        >
          {fields.map(({ name }) => (
            <ContentField
              key={name}
              path={[...path, name]}
              group={heading}
              copy={{ notes }}
            />
          ))}
        </ContentFieldGroup>
      </div>
    );
  }

  const KindComponent = FIELD_KIND_COMPONENTS[kind];
  const fieldName = path.at(-1);
  const note = isString(fieldName) ? notes?.[fieldName] : undefined;
  const ownHint = hint ?? copy.hint;
  const fieldHint = note
    ? [ownHint, note].filter(isDefined).join(' ')
    : ownHint;

  return (
    <div id={revealId} onBlur={leave}>
      <KindComponent
        path={path}
        field={valueField}
        value={value}
        onChange={(next) => {
          setValue(next);
          write?.(path, next);
        }}
        copy={{
          ...copy,
          hint: fieldHint,
          isLabelHidden:
            isScreenReaderOnly || isFieldLabelHidden(copy.label, group),
          isHintHidden: isScreenReaderOnly,
        }}
        access={{ isReadOnly, lockReason, describedBy: readOnlyNoticeId }}
        dependentFields={
          hasLength(dependents)
            ? dependents.map((name) => (
                <ContentField
                  key={name}
                  path={[...path.slice(0, -1), name]}
                  isUnderItsSwitch={true}
                />
              ))
            : undefined
        }
      />
      {after}
    </div>
  );
};
