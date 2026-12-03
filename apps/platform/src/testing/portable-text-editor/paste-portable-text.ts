import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { stubIsContentEditable } from './stub-is-content-editable';

const PORTABLE_TEXT_MIME_TYPE = 'application/x-portable-text';
export const pastePortableText = async (
  editable: HTMLElement,
  blocks: readonly unknown[],
) => {
  const restore = stubIsContentEditable();
  const json = JSON.stringify(blocks);

  await userEvent.click(editable);
  await act(async () => {
    fireEvent.paste(editable, {
      clipboardData: {
        types: [PORTABLE_TEXT_MIME_TYPE],
        getData: (mimeType: string) =>
          mimeType === PORTABLE_TEXT_MIME_TYPE ? json : '',
        files: [],
        items: [],
      },
    });
  });
  restore();
};
