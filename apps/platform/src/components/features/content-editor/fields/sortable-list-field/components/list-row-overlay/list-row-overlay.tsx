import { listRowVariants } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row/list-row-variants';
import { Icon } from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';

type TListRowOverlayProps = {
  title: string;
};

export const ListRowOverlay = ({ title }: TListRowOverlayProps) => {
  const {
    row,
    head,
    grip,
    title: titleClass,
  } = listRowVariants({
    isOverlay: true,
  });

  return (
    <div className={row()}>
      <div className={head()}>
        <span className={grip()}>
          <Icon name={ICONS.GRIP} size={ICON_SIZE.SM} />
        </span>
        <span className={titleClass()}>{title}</span>
      </div>
    </div>
  );
};
