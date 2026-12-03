const IS_CONTENT_EDITABLE = 'isContentEditable';
const CONTENT_EDITABLE_SELECTOR =
  '[contenteditable="true"], [contenteditable="true"] *';

export const stubIsContentEditable = () => {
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
