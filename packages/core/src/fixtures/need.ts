/**
 * Reads a value set by an earlier step, with a clear error if that step did not run.
 * Use it instead of `!`, which is forbidden.
 *
 * ```ts
 * await claimPage.open(need(ctx.claimId, 'claimId'));
 * ```
 */
export function need<Value>(value: Value | undefined, fieldName: string): Value {
  if (value === undefined) {
    throw new Error(`ctx.${fieldName} is not set: the step that sets it did not run`);
  }
  return value;
}
