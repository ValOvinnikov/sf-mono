export const loadBoardFrame = async (html: string, width: number) => {
  const frame = document.createElement('iframe');
  frame.style.display = 'block';
  frame.style.border = '0';
  frame.style.width = `${width}px`;
  const loaded = new Promise((resolve) => {
    frame.addEventListener('load', resolve, { once: true });
  });
  frame.srcdoc = html;
  document.body.append(frame);
  onTestFinished(() => frame.remove());
  await loaded;
  const board = frame.contentDocument;
  if (!board) {
    throw new Error('The board frame has no document.');
  }
  await board.fonts.ready;
  frame.style.height = `${board.documentElement.scrollHeight}px`;
  return { frame, board };
};
