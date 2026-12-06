import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, type ReactNode, useContext } from 'react';

export type TPublishPromptProps = {
  isOpen: boolean;
  actionLabel: string;
  onClose: () => void;
  onPublish: () => void;
};

type TPublishPrompt = {
  isAsked: boolean;
  render: (props: TPublishPromptProps) => ReactNode;
};

export const PublishPromptContext =
  createContext<TMaybeUndefined<TPublishPrompt>>(undefined);

export const usePublishPrompt = (): TMaybeUndefined<TPublishPrompt> =>
  useContext(PublishPromptContext);
