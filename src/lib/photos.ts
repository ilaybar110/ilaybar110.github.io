import type { ImageMetadata } from 'astro';

// Service photos live in src/assets/services/<slug>.<ext> and go through astro:assets
// (AVIF/WebP, responsive widths). Matched by slug, case-insensitively.
const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/services/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

const bySlug = new Map<string, ImageMetadata>(
  Object.entries(files).map(([path, mod]) => [
    path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase(),
    mod.default,
  ]),
);

/** The photo for a service slug, or undefined when none has been added yet. */
export const servicePhoto = (slug: string): ImageMetadata | undefined => bySlug.get(slug.toLowerCase());
