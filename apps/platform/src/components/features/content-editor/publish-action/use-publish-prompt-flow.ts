import { useEffect, useEffectEvent, useState } from 'react';

import { usePublishPrompt } from './publish-prompt-context';

export const usePublishPromptFlow = (
  start: () => Promise<void>,
  actionLabel: string,
) => {
  const prompt = usePublishPrompt();
  const [isOpen, setIsOpen] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const startQueued = useEffectEvent(() => void start());

  useEffect(() => {
    if (queuedCount > 0) startQueued();
  }, [queuedCount]);

  return {
    press: () => {
      if (prompt?.isAsked) setIsOpen(true);
      else void start();
    },
    dialog: prompt?.render({
      isOpen,
      actionLabel,
      onClose: () => setIsOpen(false),
      onPublish: () => {
        if (!isOpen) return;
        setIsOpen(false);
        setQueuedCount((count) => count + 1);
      },
    }),
  };
};
