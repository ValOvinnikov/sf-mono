import {
  openFinding,
  type TOpenFindingInput,
} from '@shinefold/db/queries/findings';

export async function openFindingOrThrow(
  input: TOpenFindingInput,
): Promise<void> {
  const opened = await openFinding(input);
  if (!opened.ok) {
    throw new Error(
      `Tenant "${input.tenantId}"'s ${input.kind} finding could not be opened (${opened.error}).`,
    );
  }
}
