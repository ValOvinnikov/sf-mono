'use client';

import { Icon } from '@platform/components/shared/icon';
import { Select } from '@platform/components/shared/select';
import {
  TEMPLATE_CHOICE_ACTION,
  TEMPLATE_OPTIONS_TEST_ID,
} from '@platform/constants/template-kinds';
import { ICONS, type TControlAria } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { templateSelectVariants } from './template-select-variants';

type TTemplateSelectOption = { id: string; name: string; usedBy: string };

type TTemplateSelectProps = {
  options: readonly TTemplateSelectOption[];
  chosenId: TMaybeUndefined<string>;
  onChoose: (id: string) => void;
  newTemplate?: { label: string; onChoose: () => void };
  aria: TControlAria;
  isLocked: boolean;
};

export const TemplateSelect = ({
  options,
  chosenId,
  onChoose,
  newTemplate,
  aria,
  isLocked,
}: TTemplateSelectProps) => {
  const { value, name, meta } = templateSelectVariants();
  const chosen = options.find(({ id }) => id === chosenId);

  return (
    <Select
      value={chosenId ?? null}
      onChange={(id) =>
        id === TEMPLATE_CHOICE_ACTION.NEW_TEMPLATE
          ? newTemplate?.onChoose()
          : onChoose(id)
      }
      isLocked={isLocked}
    >
      <Select.Trigger aria={aria} isLocked={isLocked}>
        {chosen && (
          <span className={value()}>
            <span className={name()}>{chosen.name}</span>
            <span className={meta()}>{chosen.usedBy}</span>
          </span>
        )}
      </Select.Trigger>
      <Select.Popup dataTestId={TEMPLATE_OPTIONS_TEST_ID}>
        {options.map((option) => (
          <Select.Item key={option.id} value={option.id}>
            <Select.ItemText className={name()}>{option.name}</Select.ItemText>
            <span className={meta()}>{option.usedBy}</span>
          </Select.Item>
        ))}
        {newTemplate && (
          <>
            <Select.Separator />
            <Select.Item
              value={TEMPLATE_CHOICE_ACTION.NEW_TEMPLATE}
              glyph={<Icon name={ICONS.PLUS} />}
            >
              {newTemplate.label}
            </Select.Item>
          </>
        )}
      </Select.Popup>
    </Select>
  );
};
