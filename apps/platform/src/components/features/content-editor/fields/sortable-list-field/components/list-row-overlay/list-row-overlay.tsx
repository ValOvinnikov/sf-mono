import { listRowVariants } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row/list-row-variants';
import { Icon } from '@platform/components/shared/icon';
import { sortableRowGripVariants } from '@platform/components/shared/sortable-rows/components/sortable-row-grip/sortable-row-grip-variants';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';

type TListRowOverlayProps = {
  title: string;
};

export const ListRowOverlay = ({ title }: TListRowOverlayProps) => {
  const {
    row,
    head,
    title: titleClass,
  } = listRowVariants({
    isOverlay: true,
  });

  return (
    <div className={row()}>
      <div className={head()}>
        <span className={sortableRowGripVariants()}>
          <Icon name={ICONS.GRIP} size={ICON_SIZE.SM} />
        </span>
        <span className={titleClass()}>{title}</span>
      </div>
    </div>
  );
};
