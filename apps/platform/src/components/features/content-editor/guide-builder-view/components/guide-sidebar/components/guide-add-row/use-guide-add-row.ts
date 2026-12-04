import { useGuideSidebarContext } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-context';
import { KEY } from '@platform/constants/keyboard';
import { SUB_PAGE_BATCH_MAX } from '@platform/constants/page-tree';
import { MEDIA_TYPE } from '@shinefold/config';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';

const LINE_BREAK = /\r?\n/;

const typedLines = (text: string) =>
  text
    .split(LINE_BREAK)
    .map((line) => line.trim())
    .filter(hasLength);

export const useGuideAddRow = (parentId: string) => {
  const t = useTranslations('guide');
  const { addPages, isAdding } = useGuideSidebarContext();
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState<TMaybeUndefined<string>>();
  const inputRef = useRef<TMaybeNull<HTMLInputElement>>(null);
  const openerRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const hasToggled = useRef(false);

  useEffect(() => {
    if (hasToggled.current) {
      (isOpen ? inputRef : openerRef).current?.focus();
    }
  }, [isOpen]);

  const toggle = (next: boolean) => {
    hasToggled.current = true;
    setIsOpen(next);
    setValue('');
    setError(undefined);
  };

  const add = (titles: readonly string[]) => {
    if (titles.length > SUB_PAGE_BATCH_MAX) {
      setError(t('tooManyPages', { count: SUB_PAGE_BATCH_MAX }));
      return;
    }

    setError(undefined);
    if (!hasArrayGotItems(titles)) return;

    addPages(parentId, titles);
    setValue('');
  };

  return {
    isOpen,
    value,
    error,
    inputRef,
    openerRef,
    open: () => toggle(true),
    onChange: setValue,
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === KEY.ESCAPE) {
        event.preventDefault();
        toggle(false);
      } else if (event.key === KEY.ENTER && !isAdding) {
        event.preventDefault();
        add(typedLines(value));
      }
    },
    onPaste: (event: ClipboardEvent<HTMLInputElement>) => {
      const text = event.clipboardData.getData(MEDIA_TYPE.TEXT);
      if (!LINE_BREAK.test(text)) return;

      event.preventDefault();
      if (!isAdding) add(typedLines(text));
    },
  };
};
