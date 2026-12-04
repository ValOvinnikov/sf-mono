import { registerHooks } from 'node:module';

const SERVER_ONLY_SPECIFIER = 'server-only';
const REACT_SERVER_CONDITION = 'react-server';

// The db client imports server-only, which throws outside react-server; a global --conditions=react-server would break next-intl here instead.
registerHooks({
  resolve: (specifier, context, nextResolve) =>
    nextResolve(
      specifier,
      specifier === SERVER_ONLY_SPECIFIER
        ? {
            ...context,
            conditions: [...context.conditions, REACT_SERVER_CONDITION],
          }
        : context,
    ),
});

export const resetSitelessQaUser = async () => {
  const { resetSitelessQaUser: reset } =
    await import('@shinefold/db/scripts/seed-qa-users/reset-siteless-qa-user');
  return reset();
};
