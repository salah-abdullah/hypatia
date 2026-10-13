/** Safe message extraction for `catch (e: unknown)` blocks. */
export const getErrorMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));
