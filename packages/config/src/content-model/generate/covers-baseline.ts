import type { TIsIdentical } from '@shinefold/config/utils';

type TAllTrue<T> = false extends T ? false : true;

type TIsOptionalKey<T, K extends keyof T> =
  Record<never, never> extends Pick<T, K> ? true : false;

type TRenameKey<T, TFrom, TTo extends PropertyKey> = {
  [K in keyof T as K extends TFrom ? TTo : K]: T[K];
};

type TArrayPart<T> = Extract<T, readonly unknown[]>;

type TRecordPart<T> = Exclude<Extract<T, object>, readonly unknown[]>;

type TIsAbsent<T> = [T] extends [never] ? true : false;

type TFieldsCovered<TModel, TBaseline, TModelKey, TBaselineKey> = TAllTrue<
  {
    [K in keyof TBaseline]-?: K extends keyof TModel
      ? TIsIdentical<
          TIsOptionalKey<TModel, K>,
          TIsOptionalKey<TBaseline, K>
        > extends true
        ? TCoversBaseline<
            Exclude<TModel[K], undefined>,
            Exclude<TBaseline[K], undefined>,
            TModelKey,
            TBaselineKey
          >
        : false
      : false;
  }[keyof TBaseline]
>;

type TRecordCovered<TModel, TBaseline, TModelKey, TBaselineKey> =
  TIsAbsent<TModel> extends true
    ? false
    : TFieldsCovered<
        TRenameKey<TModel, TModelKey, Extract<TBaselineKey, PropertyKey>>,
        TBaseline,
        TModelKey,
        TBaselineKey
      >;

type TSomeRecordCovers<TCandidate, TMember, TModelKey, TBaselineKey> =
  true extends (
    TCandidate extends unknown
      ? TRecordCovered<TCandidate, TMember, TModelKey, TBaselineKey>
      : never
  )
    ? true
    : false;

type TEachRecordCovered<TModel, TMember, TModelKey, TBaselineKey> =
  TMember extends { _type: infer TTypeName }
    ? TSomeRecordCovers<
        Extract<TModel, { _type: TTypeName }>,
        TMember,
        TModelKey,
        TBaselineKey
      >
    : TSomeRecordCovers<TModel, TMember, TModelKey, TBaselineKey>;

type TPartCovered<TModelPart, TBaselinePart, TCovered> =
  TIsAbsent<TBaselinePart> extends true
    ? TIsAbsent<TModelPart>
    : TIsAbsent<TModelPart> extends true
      ? false
      : TCovered;

/**
 * True when every field the baseline type has is in the model type, equally optional and covered in turn,
 * whatever the model adds beside it.
 */
export type TCoversBaseline<TModel, TBaseline, TModelKey, TBaselineKey> =
  TIsIdentical<TModel, TBaseline> extends true
    ? true
    : TAllTrue<
        | TIsIdentical<Exclude<TModel, object>, Exclude<TBaseline, object>>
        | TPartCovered<
            TArrayPart<TModel>,
            TArrayPart<TBaseline>,
            TCoversBaseline<
              TArrayPart<TModel>[number],
              TArrayPart<TBaseline>[number],
              TModelKey,
              TBaselineKey
            >
          >
        | TPartCovered<
            TRecordPart<TModel>,
            TRecordPart<TBaseline>,
            TAllTrue<
              TEachRecordCovered<
                TRecordPart<TModel>,
                TRecordPart<TBaseline>,
                TModelKey,
                TBaselineKey
              >
            >
          >
      >;
