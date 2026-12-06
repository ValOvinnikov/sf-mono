'use client';

import { CONTENT_PREVIEW_HIDDEN_COOKIE } from '@platform/constants/preview';
import { usePersistentFlag } from '@platform/utils/use-persistent-flag/use-persistent-flag';
import type { IWithChildren } from '@shinefold/config/react';
import { createContext, use } from 'react';

type TEditorPreviewMemory = {
  isHidden: boolean;
  rememberHidden: (isHidden: boolean) => void;
};

const EditorPreviewMemoryContext = createContext<TEditorPreviewMemory>({
  isHidden: false,
  rememberHidden: () => undefined,
});

type TEditorPreviewMemoryProviderProps = IWithChildren & {
  isInitiallyHidden: boolean;
};

export const EditorPreviewMemoryProvider = ({
  isInitiallyHidden,
  children,
}: TEditorPreviewMemoryProviderProps) => {
  const [isHidden, rememberHidden] = usePersistentFlag(
    CONTENT_PREVIEW_HIDDEN_COOKIE,
    isInitiallyHidden,
  );

  return (
    <EditorPreviewMemoryContext value={{ isHidden, rememberHidden }}>
      {children}
    </EditorPreviewMemoryContext>
  );
};

export const useEditorPreviewMemory = () => use(EditorPreviewMemoryContext);
