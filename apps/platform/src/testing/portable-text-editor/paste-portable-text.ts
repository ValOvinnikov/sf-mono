import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const PORTABLE_TEXT_MIME_TYPE = 'application/x-portable-text';
const IS_CONTENT_EDITABLE = 'isContentEditable';
const CONTENT_EDITABLE_SELECTOR =
  '[contenteditable="true"], [contenteditable="true"] *';

const stubIsContentEditable = () => {
  Object.defineProperty(HTMLElement.prototype, IS_CONTENT_EDITABLE, {
    configurable: true,
    get(this: HTMLElement) {
      return this.matches(CONTENT_EDITABLE_SELECTOR);
    },
  });

  return () => {
    Reflect.deleteProperty(HTMLElement.prototype, IS_CONTENT_EDITABLE);
  };
};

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
