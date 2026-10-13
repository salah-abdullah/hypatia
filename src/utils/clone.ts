/**
 * Deep-copies JSON-compatible data into a plain object.
 * structuredClone() throws DataCloneError on Vue reactive proxies, so state held in
 * a ref/reactive must be copied this way before it is written to IndexedDB.
 */
export const clonePlain = <T>(value: T): T => JSON.parse(JSON.stringify(value));
