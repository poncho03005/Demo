import type { ImageSourcePropType } from 'react-native';

// RN's bundler needs static `require()` calls, so asset_key -> image is a
// fixed lookup table rather than a dynamic require. Add a line here whenever
// a new shop item's asset_key is introduced on the backend
// (backend/src/db/seeds/001_shop_items.ts).
export const HAT_ASSETS: Record<string, ImageSourcePropType> = {
  hat_cap: require('../../assets/avatar/hats/hat_cap.png'),
  hat_wizard: require('../../assets/avatar/hats/hat_wizard.png'),
  hat_bandana: require('../../assets/avatar/hats/hat_bandana.png'),
};

export const OUTFIT_ASSETS: Record<string, ImageSourcePropType> = {
  outfit_tracksuit: require('../../assets/avatar/outfits/outfit_tracksuit.png'),
  outfit_superhero: require('../../assets/avatar/outfits/outfit_superhero.png'),
  outfit_swimsuit: require('../../assets/avatar/outfits/outfit_swimsuit.png'),
};

export const BACKGROUND_ASSETS: Record<string, ImageSourcePropType> = {
  background_beach: require('../../assets/avatar/backgrounds/background_beach.png'),
  background_mountain: require('../../assets/avatar/backgrounds/background_mountain.png'),
  background_city: require('../../assets/avatar/backgrounds/background_city.png'),
};

export const ACCESSORY_ASSETS: Record<string, ImageSourcePropType> = {
  accessory_glasses: require('../../assets/avatar/accessories/accessory_glasses.png'),
  accessory_medal: require('../../assets/avatar/accessories/accessory_medal.png'),
  accessory_wristband: require('../../assets/avatar/accessories/accessory_wristband.png'),
};

export const MONKEY_BASE_ASSET: ImageSourcePropType = require('../../assets/avatar/base/monkey_base.png');
