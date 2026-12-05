import { Select as BaseSelect } from '@base-ui/react/select';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';

export const SelectSeparator = () => {
  const { separator } = menuSurfaceVariants();

  return <BaseSelect.Separator className={separator()} />;
};
