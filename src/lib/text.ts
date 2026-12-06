import { site } from '../data/site';

/** Service area for use mid-sentence: "All of Metropolitan Adelaide" -> "all of metropolitan Adelaide". */
export const areaInline = site.serviceArea.replace(/^All of Metropolitan/i, 'all of metropolitan').replace(/^All of/, 'all of');
