import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { replaceSearchParam } from './replace-search-param';

const paramFaker = createMockFaker(90451);
const MOCK_NAME = paramFaker.string.alpha(6);
const MOCK_VALUE = paramFaker.string.alpha(8);
const MOCK_PATH = `/${paramFaker.string.alpha(5)}`;

const currentParam = () =>
  new URL(window.location.href).searchParams.get(MOCK_NAME);

describe(replaceSearchParam, () => {
  beforeEach(() => {
    window.history.replaceState(null, '', MOCK_PATH);
  });

  it('sets the param in the address without adding a history entry', () => {
    const { length } = window.history;

    replaceSearchParam(MOCK_NAME, MOCK_VALUE);

    expect(currentParam()).toBe(MOCK_VALUE);
    expect(window.history.length).toBe(length);
  });

  it('deletes the param when given no value', () => {
    replaceSearchParam(MOCK_NAME, MOCK_VALUE);

    replaceSearchParam(MOCK_NAME, undefined);

    expect(currentParam()).toBeNull();
    expect(window.location.pathname).toBe(MOCK_PATH);
  });
});
