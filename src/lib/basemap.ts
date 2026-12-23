/**
 * CARTO dark basemap, shared by every Leaflet map on the site. The key is
 * hardcoded on purpose: basemap keys ship to every browser in the tile URLs
 * regardless; it's domain-restricted in the CARTO dashboard, not hidden.
 */
export const BASEMAP_URL =
  "https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_4jei_1_a284ddb7a10f6ae720ffa171";
