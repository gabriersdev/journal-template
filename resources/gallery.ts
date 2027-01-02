export type GalleryCollection = {
  postSlug: string;
  folder: string;
  fileName: string;
  range: [number, number];
  padLength?: number;
  altContext: string;
  baseUrl?: string;
};

/**
 * Register visual slide collections linked to published posts.
 * Example:
 * {
 *   postSlug: "start-here",
 *   folder: "start-here",
 *   fileName: "slide-[].png",
 *   range: [1, 5],
 *   padLength: 2,
 *   altContext: "Overview slides for Start Here.",
 * }
 */
export const galleryCollections: GalleryCollection[] = [];

export function buildGallerySlideUrls(collection: GalleryCollection): string[] {
  const [start, end] = collection.range;
  const padLength = collection.padLength ?? 0;
  const urls: string[] = [];

  for (let i = start; i <= end; i++) {
    const formattedIndex = padLength > 0 ? i.toString().padStart(padLength, "0") : i.toString();
    const resolvedFileName = collection.fileName.replace("[]", formattedIndex);
    urls.push(`/image-grid/${collection.folder}/${resolvedFileName}`);
  }

  return urls;
}
