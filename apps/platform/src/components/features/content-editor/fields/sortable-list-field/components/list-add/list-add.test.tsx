import messages from '@platform/i18n/messages/en.json';
import { customRender, screen } from '@platform/testing/custom-render';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import userEvent from '@testing-library/user-event';
import { createTranslator } from 'next-intl';

import { ListAdd } from './list-add';

const t = createTranslator({ locale: LOCALE_ISO_CODES.EN, messages });
const MOCK_LABEL = 'Add link';
const MOCK_LOCK_REASON = t('sortableListField.addLimit', { max: 2 });

const setup = customRender(ListAdd, {
  label: MOCK_LABEL,
  options: [{ type: 'link', name: 'Link' }],
  onAdd: vi.fn(),
  lockReason: undefined,
  isLink: false,
});

describe(`<${ListAdd.name}/>`, () => {
  it('locks Add at the maximum and says how many are allowed', async () => {
    const onAdd = vi.fn();
    setup({ onAdd, lockReason: MOCK_LOCK_REASON });
    const add = screen.getByRole('button', { name: MOCK_LABEL });

    await userEvent.click(add);

    expect(add).toHaveAccessibleDescription(MOCK_LOCK_REASON);
    expect(onAdd).not.toHaveBeenCalled();
  });
});
