export type TValueOf<Obj> = Obj[keyof Obj];

export type TIsIdentical<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
