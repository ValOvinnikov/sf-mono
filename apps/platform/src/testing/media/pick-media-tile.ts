import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import type { UserEvent } from '@testing-library/user-event';

const tPicker = makeEnTranslator('contentEditor.mediaPicker');

export const pickMediaTile = async (
  user: Pick<UserEvent, 'click'>,
  filename: string,
) => {
  const picker = await screen.findByRole('dialog', { name: tPicker('title') });
  const tile = await within(picker).findByRole('radio', { name: filename });
  await user.click(tile);
  const confirm = within(picker).getByRole('button', {
    name: tPicker('choose'),
  });
  await user.click(confirm);
};
