// Matches the fades' w-7, so a scrolled-to option clears the fade on its side.
export const SEGMENTED_FADE_WIDTH_PX = 28;

type TTrackFadesProps = {
  hasMoreStart: boolean;
  hasMoreEnd: boolean;
  startClassName: string;
  endClassName: string;
};

export const TrackFades = ({
  hasMoreStart,
  hasMoreEnd,
  startClassName,
  endClassName,
}: TTrackFadesProps) => (
  <>
    {hasMoreStart && <span aria-hidden={true} className={startClassName} />}
    {hasMoreEnd && <span aria-hidden={true} className={endClassName} />}
  </>
);
