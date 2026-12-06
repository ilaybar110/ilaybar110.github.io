import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../data/site';

/** Service area for use mid-sentence: "All of Metropolitan Adelaide" -> "all of metropolitan Adelaide". */
export const areaInline = site.serviceArea.replace(/^All of Metropolitan/i, 'all of metropolitan').replace(/^All of/, 'all of');

/** True when a real photo exists in /public at this path (checked at build time). */
export const photoExists = (src: string) => !!src && existsSync(join(process.cwd(), 'public', src.replace(/^\//, '')));
