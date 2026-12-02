import { REVEALED_FIELDS_TEST_ID } from '@platform/constants/content-editor';
import type { IWithChildren } from '@shinefold/config/react';
import { type ReactNode, useId } from 'react';

import { revealingSwitchFieldVariants } from './revealing-switch-field-variants';

type TRevealingSwitchFieldProps = IWithChildren & {
  isOn: boolean;
  renderSwitch: (controls: string) => ReactNode;
};

export const RevealingSwitchField = ({
  isOn,
  renderSwitch,
  children,
}: TRevealingSwitchFieldProps) => {
  const fieldsId = useId();
  const { root, fields } = revealingSwitchFieldVariants();

  return (
    <div className={root()}>
      {renderSwitch(fieldsId)}
      <div id={fieldsId} hidden={!isOn} data-testid={REVEALED_FIELDS_TEST_ID}>
        <div className={fields()}>{children}</div>
      </div>
    </div>
  );
};
