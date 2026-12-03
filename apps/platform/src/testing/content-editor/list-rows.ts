import { screen, within } from '@platform/testing/custom-render';

export const listRows = (container: HTMLElement = document.body) => {
  const [list] = within(container).getAllByRole('list');

  return list ? within(list).getAllByRole('listitem') : [];
};

export const listRowTitles = (container?: HTMLElement) =>
  listRows(container).map(
    (row) => within(row).getAllByText(/./)[0]?.textContent,
  );

export const buttonNamed = (name: string) =>
  screen.getByRole('button', { name });
