export const caretAnchor = () => {
  const selection = window.getSelection();
  const rect = selection?.rangeCount
    ? selection.getRangeAt(0).getBoundingClientRect()
    : undefined;

  return { top: rect?.bottom ?? 0, left: rect?.left ?? 0 };
};
