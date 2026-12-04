const IS_CONTENT_EDITABLE = 'isContentEditable';
const CONTENT_EDITABLE_ATTRIBUTE = 'contenteditable';
const CONTENT_EDITABLE_SELECTOR = `[${CONTENT_EDITABLE_ATTRIBUTE}]`;

export const stubIsContentEditable = () => {
  Object.defineProperty(HTMLElement.prototype, IS_CONTENT_EDITABLE, {
    configurable: true,
    get(this: HTMLElement) {
      return (
        this.closest(CONTENT_EDITABLE_SELECTOR)?.getAttribute(
          CONTENT_EDITABLE_ATTRIBUTE,
        ) === String(true)
      );
    },
  });

  return () => {
    Reflect.deleteProperty(HTMLElement.prototype, IS_CONTENT_EDITABLE);
  };
};
