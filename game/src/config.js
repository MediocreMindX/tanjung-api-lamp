// The Lamp of Tanjung Api — shared constants.
// A point-and-click adventure in one painted scene: a lighthouse keeper's
// cottage on a foggy Javanese coast at dusk. Laras, the young keeper, must
// light the great lamp before nightfall.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const STEP = 1 / 60;
/** The night deadline, in seconds: light the lamp before this runs out. */
export const NIGHT_SECONDS = 300;
/** Inventory slots shown in the strip. */
export const INVENTORY_SLOTS = 4;
/** localStorage key for the best (fastest) finish. */
export const BEST_KEY = 'tanjung-api-best-seconds-left';
