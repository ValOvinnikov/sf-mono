'use client';

import { useRouter } from '@platform/i18n/base-navigation';
import { isFramingRoute } from '@platform/utils/draft-preview-routes/draft-preview-routes';
import {
  formatLanguageChanges,
  type TLanguageChangeCount,
} from '@platform/utils/format-language-changes/format-language-changes';
import { navigateTo } from '@platform/utils/navigate-to/navigate-to';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { isNull } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';

import { LeavePageDialog } from './components/leave-page-dialog/leave-page-dialog';

type TNavigateEvent = { preventDefault: () => void };

export type TUnsavedChangesGuard = {
  pageTitle: string;
  changeCount: number;
  changesByLanguage?: TLanguageChangeCount[];
  save: () => Promise<boolean>;
  discard: () => void;
  saveBeforeLeaving?: () => Promise<boolean>;
};

type TUnsavedChangesContext = {
  setGuard: (guard: TMaybeNull<TUnsavedChangesGuard>) => void;
  interceptNavigation: (href: string, event: TNavigateEvent) => void;
};

const UnsavedChangesContext =
  createContext<TMaybeUndefined<TUnsavedChangesContext>>(undefined);

const NavigatingInPlaceContext = createContext(false);

export const UnsavedChangesProvider = ({ children }: IWithChildren) => {
  const t = useTranslations('leavePageDialog');
  const router = useRouter();
  const routerRef = useRef(router);
  const guardRef = useRef<TMaybeNull<TUnsavedChangesGuard>>(null);
  const [blocked, setBlocked] =
    useState<TMaybeNull<{ href: string; guard: TUnsavedChangesGuard }>>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isNavigatingInPlace, startNavigation] = useTransition();

  useEffect(() => {
    routerRef.current = router;
  });

  const go = (href: string) =>
    navigateTo(
      { push: (to) => startNavigation(() => routerRef.current.push(to)) },
      href,
    );

  const leave = (href: string) => {
    guardRef.current = null;
    setBlocked(null);
    go(href);
  };

  const [context] = useState<TUnsavedChangesContext>(() => ({
    setGuard: (guard) => {
      guardRef.current = guard;
    },
    interceptNavigation: (href, event) => {
      const guard = guardRef.current;
      if (!guard && !isFramingRoute(href)) return;
      event.preventDefault();
      if (!guard) {
        go(href);
        return;
      }
      if (!guard.saveBeforeLeaving) {
        setBlocked({ href, guard });
        return;
      }
      void guard.saveBeforeLeaving().then((isSaved) => {
        if (isSaved) leave(href);
        else setBlocked({ href, guard });
      });
    },
  }));

  const handleDiscard = () => {
    if (!blocked) return;
    blocked.guard.discard();
    leave(blocked.href);
  };

  const handleSave = async () => {
    if (!blocked) return;
    setIsSaving(true);
    const isSaved = await blocked.guard.save();
    setIsSaving(false);
    if (isSaved) {
      leave(blocked.href);
    } else {
      setBlocked(null);
    }
  };

  const description = (() => {
    if (!blocked) return '';
    const { changeCount, pageTitle, changesByLanguage = [] } = blocked.guard;
    const languages = formatLanguageChanges(changesByLanguage);
    const values = { count: changeCount, page: pageTitle };
    return languages
      ? t('descriptionByLanguage', { ...values, languages })
      : t('description', values);
  })();

  return (
    <UnsavedChangesContext.Provider value={context}>
      <NavigatingInPlaceContext value={isNavigatingInPlace}>
        {children}
      </NavigatingInPlaceContext>
      <LeavePageDialog
        isOpen={!isNull(blocked)}
        description={description}
        isSaving={isSaving}
        onStay={() => setBlocked(null)}
        onDiscard={handleDiscard}
        onSave={handleSave}
      />
    </UnsavedChangesContext.Provider>
  );
};

const useUnsavedChangesContext = (hookName: string) => {
  const context = useContext(UnsavedChangesContext);
  if (!context) {
    throw new Error(
      `${hookName} must be used within an UnsavedChangesProvider`,
    );
  }
  return context;
};

export const useUnsavedChangesGuard = (
  guard: TMaybeNull<TUnsavedChangesGuard>,
) => {
  const { setGuard } = useUnsavedChangesContext('useUnsavedChangesGuard');

  useEffect(() => {
    setGuard(guard);
  });

  useEffect(() => () => setGuard(null), [setGuard]);
};

export const useInterceptNavigation = () =>
  useUnsavedChangesContext('useInterceptNavigation').interceptNavigation;

export const useIsNavigatingInPlace = () =>
  useContext(NavigatingInPlaceContext);
