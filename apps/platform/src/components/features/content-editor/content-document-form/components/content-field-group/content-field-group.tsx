import type { TContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { Heading } from '@platform/components/shared/heading';
import { LockedReason } from '@platform/components/shared/locked-reason';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useId } from 'react';

import { contentFieldGroupVariants } from './content-field-group-variants';

type TContentFieldGroupProps = IWithChildren & {
  copy: TContentFieldCopy;
  lockReason: TMaybeUndefined<string>;
  onLeave?: () => void;
  isList?: boolean;
  isNested?: boolean;
};

export const ContentFieldGroup = ({
  copy: { label, error, warning },
  lockReason,
  onLeave,
  isList = false,
  isNested = false,
  children,
}: TContentFieldGroupProps) => {
  const headingId = useId();
  const problemId = useId();
  const {
    root,
    header,
    error: errorSlot,
    warning: warningSlot,
    fields,
  } = contentFieldGroupVariants();

  return (
    <section
      aria-labelledby={headingId}
      aria-describedby={error || warning ? problemId : undefined}
      onBlur={onLeave}
      data-separated={(!isList && !isNested) || undefined}
      className={root()}
    >
      <div className={header()}>
        <Heading
          id={headingId}
          level={isNested ? 4 : 3}
          size={isNested ? 'smallTitle' : 'cardTitle'}
        >
          {label}
        </Heading>
        {error && (
          <p id={problemId} className={errorSlot()}>
            {error}
          </p>
        )}
        {!error && warning && (
          <p id={problemId} className={warningSlot()}>
            {warning}
          </p>
        )}
      </div>
      {lockReason ? (
        <LockedReason isFieldDescription={false}>{lockReason}</LockedReason>
      ) : (
        <div className={fields()}>{children}</div>
      )}
    </section>
  );
};
