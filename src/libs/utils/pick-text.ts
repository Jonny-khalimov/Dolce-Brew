/**
 * Copies only the named fields, and only when they are text.
 * Anything else in the request is dropped: extra fields and query objects like { "$ne": null }.
 */
export function pickText<K extends string>(
  input: object | undefined,
  fields: readonly K[],
): Partial<Record<K, string>> {
  const result: Partial<Record<K, string>> = {};
  for (const field of fields) {
    const value: unknown = (input as Record<string, unknown> | undefined)?.[field];
    if (typeof value === "string") result[field] = value;
  }
  return result;
}
