import { MEDIA_TYPE } from '@shinefold/config/constants';
import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { keys } from 'remeda';

import { stubIsContentEditable } from './stub-is-content-editable';

const PORTABLE_TEXT_MIME_TYPE = 'application/x-portable-text';

const pasteClipboard = async (
  editable: HTMLElement,
  clipboard: Record<string, string>,
) => {
  const restore = stubIsContentEditable();

  await userEvent.click(editable);
  await act(async () => {
    fireEvent.paste(editable, {
      clipboardData: {
        types: keys(clipboard),
        getData: (mimeType: string) => clipboard[mimeType] ?? '',
        files: [],
        items: [],
      },
    });
  });
  restore();
};

export const pastePortableText = (
  editable: HTMLElement,
  blocks: readonly unknown[],
) =>
  pasteClipboard(editable, {
    [PORTABLE_TEXT_MIME_TYPE]: JSON.stringify(blocks),
  });

export const pasteHtml = (editable: HTMLElement, html: string, text: string) =>
  pasteClipboard(editable, {
    [MEDIA_TYPE.HTML]: html,
    [MEDIA_TYPE.TEXT]: text,
  });
