import type { TCoversBaseline } from './covers-baseline';

declare const modelSymbol: unique symbol;
declare const baselineSymbol: unique symbol;

type TCovers<TModel, TBaseline> = TCoversBaseline<
  TModel,
  TBaseline,
  typeof modelSymbol,
  typeof baselineSymbol
>;

type TBaselineCard = {
  _type: 'card';
  title?: string;
  tone?: 'LIGHT' | 'DARK';
  items?: Array<{ _key: string; _type: 'item'; label?: string }>;
};

type TBaselineReference<TTarget> = {
  _ref: string;
  _type: 'reference';
  [baselineSymbol]?: TTarget;
};

type TModelReference<TTarget> = {
  _ref: string;
  _type: 'reference';
  [modelSymbol]?: TTarget;
};

describe('TCoversBaseline', () => {
  it('passes a model type identical to the baseline', () => {
    expectTypeOf<TCovers<TBaselineCard, TBaselineCard>>().toEqualTypeOf<true>();
  });

  it('passes an optional field the model adds', () => {
    expectTypeOf<
      TCovers<TBaselineCard & { subtitle?: string }, TBaselineCard>
    >().toEqualTypeOf<true>();
  });

  it('passes a field the model adds to an array item', () => {
    expectTypeOf<
      TCovers<
        Omit<TBaselineCard, 'items'> & {
          items?: Array<{
            _key: string;
            _type: 'item';
            label?: string;
            hint?: string;
          }>;
        },
        TBaselineCard
      >
    >().toEqualTypeOf<true>();
  });

  it('passes a type the model adds to a union', () => {
    expectTypeOf<
      TCovers<
        TModelReference<'post'> | TModelReference<'page'>,
        TBaselineReference<'post'>
      >
    >().toEqualTypeOf<true>();
  });

  it('reads the model reference symbol as the baseline one', () => {
    expectTypeOf<
      TCovers<
        TModelReference<'post'> | TModelReference<'page'>,
        TBaselineReference<'post'> | TBaselineReference<'page'>
      >
    >().toEqualTypeOf<true>();
  });

  it('fails a baseline field the model removes', () => {
    expectTypeOf<
      TCovers<Omit<TBaselineCard, 'title'>, TBaselineCard>
    >().toEqualTypeOf<false>();
  });

  it('fails a baseline field the model retypes', () => {
    expectTypeOf<
      TCovers<Omit<TBaselineCard, 'tone'> & { tone?: string }, TBaselineCard>
    >().toEqualTypeOf<false>();
  });

  it('fails a baseline field the model makes required', () => {
    expectTypeOf<
      TCovers<Omit<TBaselineCard, 'title'> & { title: string }, TBaselineCard>
    >().toEqualTypeOf<false>();
  });

  it('fails a field the model retypes inside an array item', () => {
    expectTypeOf<
      TCovers<
        Omit<TBaselineCard, 'items'> & {
          items?: Array<{ _key: string; _type: 'item'; label?: number }>;
        },
        TBaselineCard
      >
    >().toEqualTypeOf<false>();
  });

  it('fails a baseline union member the model drops', () => {
    expectTypeOf<
      TCovers<
        TModelReference<'post'>,
        TBaselineReference<'post'> | TBaselineReference<'page'>
      >
    >().toEqualTypeOf<false>();
  });
});
