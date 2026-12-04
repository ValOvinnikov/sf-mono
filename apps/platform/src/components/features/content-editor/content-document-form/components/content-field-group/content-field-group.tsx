import type { TContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { Heading } from '@platform/components/shared/heading';
import { LockedReason } from '@platform/components/shared/locked-reason';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useId } from 'react';

import { contentFieldGroupVariants } from './content-field-group-variants';

type TContentFieldGroupProps = IWithChildren & {
  copy: TContentFieldCopy;
  lockReason: TMaybeUndefined<string>;
  onLeave?: () => void;
  titleId?: string;
  isList?: boolean;
  isNested?: boolean;
};

export const ContentFieldGroup = ({
  copy: { label, error, warning },
  lockReason,
  onLeave,
  titleId,
  isList = false,
  isNested = false,
  children,
}: TContentFieldGroupProps) => {
  const headingId = useId();
  const problemId = useId();
  const isTitledOutside = !isUndefined(titleId);
  const problem = error ?? warning;
  const {
    root,
    header,
    error: errorSlot,
    warning: warningSlot,
    fields,
  } = contentFieldGroupVariants();

  return (
    <section
      aria-labelledby={titleId ?? headingId}
      aria-describedby={problem ? problemId : undefined}
      onBlur={onLeave}
      data-separated={(!isList && !isNested && !isTitledOutside) || undefined}
      className={root()}
    >
      {(!isTitledOutside || problem) && (
        <div className={header()}>
          {!isTitledOutside && (
            <Heading
              id={headingId}
              level={isNested ? 4 : 3}
              size={isNested ? 'smallTitle' : 'cardTitle'}
            >
              {label}
            </Heading>
          )}
          {problem && (
            <p id={problemId} className={error ? errorSlot() : warningSlot()}>
              {problem}
            </p>
          )}
        </div>
      )}
      {lockReason ? (
        <LockedReason isFieldDescription={false}>{lockReason}</LockedReason>
      ) : (
        <div className={fields()}>{children}</div>
      )}
    </section>
  );
};
