import { Heading } from '@platform/components/shared/heading';
import { LockedReason } from '@platform/components/shared/locked-reason';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useId } from 'react';

import { contentFieldGroupVariants } from './content-field-group-variants';

type TContentFieldGroupProps = IWithChildren & {
  label: string;
  lockReason: TMaybeUndefined<string>;
};

export const ContentFieldGroup = ({
  label,
  lockReason,
  children,
}: TContentFieldGroupProps) => {
  const headingId = useId();
  const { root, fields } = contentFieldGroupVariants();

  return (
    <section aria-labelledby={headingId} className={root()}>
      <Heading id={headingId} level={3} size="cardTitle">
        {label}
      </Heading>
      {lockReason ? (
        <LockedReason isFieldDescription={false}>{lockReason}</LockedReason>
      ) : (
        <div className={fields()}>{children}</div>
      )}
    </section>
  );
};
