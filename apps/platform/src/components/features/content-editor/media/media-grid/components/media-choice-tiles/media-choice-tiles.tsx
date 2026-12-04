'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { MediaChoiceTile } from '@platform/components/features/content-editor/media/media-grid/components/media-choice-tile';
import type { TMediaGridChoice } from '@platform/components/features/content-editor/media/media-grid/media-grid-choice';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { IWithClassName } from '@shinefold/config/types';

export type TMediaChoiceTilesProps = IWithClassName & {
  tiles: TMediaTile[];
  choice: TMediaGridChoice;
};

export const MediaChoiceTiles = ({
  tiles,
  choice: { label, pickedId, onPick, onChoose },
  className,
}: TMediaChoiceTilesProps) => (
  <RadioGroup
    aria-label={label}
    value={pickedId ?? null}
    onValueChange={(id) => onPick(String(id))}
    className={className}
  >
    {tiles.map((tile) => (
      <MediaChoiceTile
        key={tile.id}
        tile={tile}
        isPicked={tile.id === pickedId}
        onChoose={onChoose}
      />
    ))}
  </RadioGroup>
);
