// Central place for "what image do I show when the backend gave me null?"
// Every component that renders a Listing/Category/User/Conversation image
// should go through resolveImage() instead of using the raw field directly,
// so the fallback behavior stays consistent everywhere.

export const PLACEHOLDER_LISTING_IMAGE =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=280&fit=crop&auto=format";

export const PLACEHOLDER_AVATAR =
  "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=64&h=64&fit=crop&auto=format";

export const PLACEHOLDER_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=64&h=64&fit=crop&auto=format";

/** Returns `url` if it's a real, non-empty string, otherwise `fallback`. */
export function resolveImage(
  url: string | null | undefined,
  fallback: string = PLACEHOLDER_LISTING_IMAGE
): string {
  return url && url.trim() !== "" ? url : fallback;
}
