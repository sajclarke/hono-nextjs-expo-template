/**
 * Lightweight module-level store for passing a selected image URI from the
 * tab-layout sheet to the Add screen without React context or URL params.
 *
 * Pattern: producer (tab layout) calls setPendingImage() before navigating;
 * consumer (add screen) calls consumePendingImage() on focus to receive and
 * clear the value in a single atomic read.
 */

let pendingImageUri: string | null = null;

export function setPendingImage(uri: string): void {
  pendingImageUri = uri;
}

/** Returns the pending URI and clears it. Returns null if nothing is pending. */
export function consumePendingImage(): string | null {
  const uri = pendingImageUri;
  pendingImageUri = null;
  return uri;
}
