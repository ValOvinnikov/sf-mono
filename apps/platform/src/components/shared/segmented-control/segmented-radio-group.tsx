'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import {
  SEGMENTED_RADIO_LAYOUT,
  type TSegmentedRadioLayout,
} from '@platform/constants/segmented-control';
import { useLockedArrowFocus } from '@platform/utils/use-locked-arrow-focus/use-locked-arrow-focus';
import { useTrackScroll } from '@platform/utils/use-track-scroll/use-track-scroll';
import type {
  TControlLock,
  TMaybeNull,
  TNamedControlAria,
} from '@shinefold/config';
import type { IWithClassName } from '@shinefold/config/types';
import { useId } from 'react';

import {
  SegmentedRadioOption,
  type TSegmentedRadioOption,
} from './components/segmented-radio-option/segmented-radio-option';
import { SelectedDescription } from './components/selected-description/selected-description';
import {
  SEGMENTED_FADE_WIDTH_PX,
  TrackFades,
} from './components/track-fades/track-fades';
import { segmentedRadioGroupVariants } from './segmented-radio-group-variants';
import { useSelectedDescription } from './use-selected-description';

type TSegmentedRadioGroupProps<TValue extends string> = IWithClassName & {
  options: TSegmentedRadioOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  aria: TNamedControlAria;
  lock?: TControlLock;
  layout?: TSegmentedRadioLayout;
};

export const SegmentedRadioGroup = <TValue extends string>({
  options,
  value,
  onChange,
  aria,
  lock = {},
  layout = SEGMENTED_RADIO_LAYOUT.TRACK,
  className,
}: TSegmentedRadioGroupProps<TValue>) => {
  const idPrefix = useId();
  const { label: ariaLabel, labelledBy, describedBy } = aria;
  const isTiles = layout === SEGMENTED_RADIO_LAYOUT.TILES;
  const isInactive = Boolean(lock.isLocked || lock.isDisabled);
  const selectedIndex = options.findIndex(
    ({ value: optionValue }) => optionValue === value,
  );
  const { trackRef, setItemRef, onScroll, hasMoreStart, hasMoreEnd } =
    useTrackScroll<HTMLDivElement, HTMLButtonElement>({
      selectedIndex,
      fadeWidth: SEGMENTED_FADE_WIDTH_PX,
    });
  const lockedIndices = new Set(
    options.flatMap(({ lockReason }, index) => (lockReason ? [index] : [])),
  );
  const { setOptionRef, onKeyDown } = useLockedArrowFocus(isInactive, {
    optionCount: options.length,
    hasVerticalArrows: true,
    lockedIndices,
  });
  const { descriptionId, description, groupDescribedBy } =
    useSelectedDescription(options, value, describedBy);
  const { root, track, fade, fadeStart, fadeEnd } = segmentedRadioGroupVariants(
    { layout },
  );

  const setRef = (index: number) => (node: TMaybeNull<HTMLButtonElement>) => {
    setItemRef(index)(node);
    setOptionRef(index)(node);
  };

  return (
    <div className={root({ class: className })}>
      <RadioGroup
        ref={trackRef}
        value={value}
        onValueChange={(nextValue: TValue) => {
          const isLockedValue = options.some(
            (option) => option.value === nextValue && option.lockReason,
          );
          if (!isLockedValue) onChange(nextValue);
        }}
        readOnly={isInactive}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-describedby={isTiles ? groupDescribedBy : describedBy}
        onScroll={onScroll}
        onKeyDownCapture={onKeyDown}
        className={track()}
      >
        {options.map((option, index) => (
          <SegmentedRadioOption
            key={option.value}
            ref={setRef(index)}
            option={option}
            idPrefix={idPrefix}
            layout={layout}
            isSelected={option.value === value}
            lock={lock}
          />
        ))}
      </RadioGroup>
      <TrackFades
        hasMoreStart={hasMoreStart}
        hasMoreEnd={hasMoreEnd}
        startClassName={fade({ class: fadeStart() })}
        endClassName={fade({ class: fadeEnd() })}
      />
      {isTiles && (
        <SelectedDescription id={descriptionId} description={description} />
      )}
    </div>
  );
};
