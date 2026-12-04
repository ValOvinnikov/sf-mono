const IS_CONTENT_EDITABLE = 'isContentEditable';
const CONTENT_EDITABLE = 'contenteditable';

export const stubIsContentEditable = () => {
  Object.defineProperty(HTMLElement.prototype, IS_CONTENT_EDITABLE, {
    configurable: true,
    get(this: HTMLElement) {
      return (
        this.closest(`[${CONTENT_EDITABLE}]`)?.getAttribute(
          CONTENT_EDITABLE,
        ) === String(true)
      );
    },
  });

  return () => {
    Reflect.deleteProperty(HTMLElement.prototype, IS_CONTENT_EDITABLE);
  };
};
