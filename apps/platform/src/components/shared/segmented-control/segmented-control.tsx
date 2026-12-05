'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { DecorativeGlyph } from '@platform/components/shared/decorative-glyph';
import {
  SEGMENTED_LAYOUT,
  SEGMENTED_STRIP_LAYOUTS,
  type TSegmentedLayout,
} from '@platform/constants/segmented-control';
import { singleSelectToggleGroupProps } from '@platform/utils/single-select-toggle-group/single-select-toggle-group';
import { useLockedArrowFocus } from '@platform/utils/use-locked-arrow-focus/use-locked-arrow-focus';
import { useTrackScroll } from '@platform/utils/use-track-scroll/use-track-scroll';
import type { TControlAria, TControlLock, TMaybeNull } from '@shinefold/config';
import type { IWithClassName } from '@shinefold/config/types';
import type { ReactNode } from 'react';

import { SelectedDescription } from './components/selected-description/selected-description';
import {
  SEGMENTED_FADE_WIDTH_PX,
  TrackFades,
} from './components/track-fades/track-fades';
import { segmentedControlVariants } from './segmented-control-variants';
import { useSelectedDescription } from './use-selected-description';

type TSegmentedControlOption<TValue extends string> = {
  value: TValue;
  label: string;
  description?: string;
  glyph?: ReactNode;
};

export type TSegmentedControlProps<TValue extends string> = IWithClassName & {
  options: TSegmentedControlOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  aria?: TControlAria;
  lock?: TControlLock;
  layout?: TSegmentedLayout;
};

export const SegmentedControl = <TValue extends string>({
  options,
  value,
  onChange,
  aria = {},
  lock = {},
  layout = SEGMENTED_LAYOUT.FIT,
  className,
}: TSegmentedControlProps<TValue>) => {
  const { isDisabled = false, isLocked = false } = lock;
  const { label: ariaLabel, labelledBy, describedBy } = aria;
  const { setOptionRef, onKeyDown } = useLockedArrowFocus(isLocked, {
    optionCount: options.length,
  });
  const { trackRef, setItemRef, onScroll, hasMoreStart, hasMoreEnd } =
    useTrackScroll<HTMLDivElement, HTMLButtonElement>({
      selectedIndex: options.findIndex(
        ({ value: optionValue }) => optionValue === value,
      ),
      fadeWidth: SEGMENTED_FADE_WIDTH_PX,
    });
  const isStrip = SEGMENTED_STRIP_LAYOUTS.includes(layout);
  const hasDescriptions = options.some(({ description }) => description);
  const hasGlyphs = options.some(({ glyph }) => glyph);
  const { descriptionId, description, groupDescribedBy } =
    useSelectedDescription(options, value, describedBy);
  const outerClassName = hasDescriptions ? undefined : className;
  const {
    wrapper,
    strip,
    root,
    option,
    glyph: glyphSlot,
    label: labelSlot,
    labelSizer,
    fade,
    fadeStart,
    fadeEnd,
  } = segmentedControlVariants({
    isInactive: isLocked || isDisabled,
    isLocked,
    hasGlyphs,
    layout,
  });

  const setRef = (index: number) => (node: TMaybeNull<HTMLButtonElement>) => {
    setItemRef(index)(node);
    setOptionRef(index)(node);
  };

  const group = (
    <ToggleGroup
      {...singleSelectToggleGroupProps(value, onChange, { isLocked })}
      ref={trackRef}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-describedby={groupDescribedBy}
      onKeyDown={onKeyDown}
      onScroll={onScroll}
      className={root({ class: isStrip ? undefined : outerClassName })}
    >
      {options.map(({ value: optionValue, label, glyph }, index) => (
        <Toggle
          key={optionValue}
          ref={setRef(index)}
          value={optionValue}
          aria-disabled={isLocked || undefined}
          className={option()}
        >
          <DecorativeGlyph glyph={glyph} className={glyphSlot()} />
          <span className={labelSlot()}>
            {label}
            <span
              aria-hidden={true}
              data-label={label}
              className={labelSizer()}
            />
          </span>
        </Toggle>
      ))}
    </ToggleGroup>
  );

  const control = isStrip ? (
    <div className={strip({ class: outerClassName })}>
      {group}
      <TrackFades
        hasMoreStart={hasMoreStart}
        hasMoreEnd={hasMoreEnd}
        startClassName={fade({ class: fadeStart() })}
        endClassName={fade({ class: fadeEnd() })}
      />
    </div>
  ) : (
    group
  );

  if (!hasDescriptions) {
    return control;
  }

  return (
    <div className={wrapper({ class: className })}>
      {control}
      <SelectedDescription id={descriptionId} description={description} />
    </div>
  );
};
