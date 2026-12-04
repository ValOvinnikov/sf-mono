import type { TRegisteredIconName } from '@platform/components/shared/icon';
import * as selectors from '@portabletext/editor/selectors';
import { useTranslations } from 'next-intl';
import { partition } from 'remeda';

import type { TToolbarDecorator } from './toolbar-decorators';
import type { TToolbarList } from './toolbar-lists';
import { useActiveFormats } from './use-active-formats';
import { useToolbarCommands } from './use-toolbar-commands';

export type TToolbarToggle = {
  key: string;
  label: string;
  icon?: TRegisteredIconName;
  shortcutKey?: string;
  isActive: boolean;
  isInMoreMenu: boolean;
  onToggle: () => void;
};

type TToolbarFormatToggleSource = {
  decorators: readonly TToolbarDecorator[];
  lists: readonly TToolbarList[];
  isLongForm: boolean;
  isCompact: boolean;
};

const isInMoreMenu = ({ isInMoreMenu }: TToolbarToggle) => isInMoreMenu;

export const useToolbarFormatToggles = ({
  decorators,
  lists,
  isLongForm,
  isCompact,
}: TToolbarFormatToggleSource) => {
  const t = useTranslations('portableTextEditorToolbar');
  const { toggleDecorator, toggleListItem } = useToolbarCommands();
  const activeDecorators = useActiveFormats(
    decorators.map(({ decorator }) => decorator),
    selectors.isActiveDecorator,
  );
  const activeLists = useActiveFormats(
    lists.map(({ listItem }) => listItem),
    selectors.isActiveListItem,
  );

  const markToggles = decorators.map((entry): TToolbarToggle => ({
    key: entry.decorator,
    label: t(entry.labelKey),
    icon: entry.icon,
    shortcutKey: 'shortcutKey' in entry ? entry.shortcutKey : undefined,
    isActive: activeDecorators.includes(entry.decorator),
    isInMoreMenu:
      entry.isInMoreMenu || (isCompact && entry.isInCompactMoreMenu),
    onToggle: () => toggleDecorator(entry.decorator),
  }));
  const listToggles = lists.map((entry): TToolbarToggle => {
    const isInMore = isCompact || (isLongForm && entry.isInLongFormMoreMenu);

    return {
      key: entry.listItem,
      label: t(
        isLongForm && !isInMore ? entry.longFormRowLabelKey : entry.labelKey,
      ),
      icon: entry.icon,
      isActive: activeLists.includes(entry.listItem),
      isInMoreMenu: isInMore,
      onToggle: () => toggleListItem(entry.listItem),
    };
  });
  const [moreMarks, rowMarks] = partition(markToggles, isInMoreMenu);
  const [moreLists, rowLists] = partition(listToggles, isInMoreMenu);

  return { rowMarks, rowLists, moreItems: [...moreMarks, ...moreLists] };
};
