import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  ACCESSORY_ASSETS,
  BACKGROUND_ASSETS,
  HAT_ASSETS,
  MONKEY_BASE_ASSET,
  OUTFIT_ASSETS,
} from './assetMap';

export interface EquippedAssetKeys {
  hatKey?: string | null;
  outfitKey?: string | null;
  backgroundKey?: string | null;
  accessoryKey?: string | null;
}

interface MonkeyAvatarProps {
  equipped: EquippedAssetKeys;
  size?: number;
}

/**
 * Renders the monkey avatar as a stack of transparent-background layers, all
 * the same canvas size, so no runtime positioning math is needed. Backend
 * only stores which asset_key is equipped per slot (see
 * backend/src/modules/avatar) — all composition happens client-side here.
 */
export function MonkeyAvatar({ equipped, size = 220 }: MonkeyAvatarProps) {
  const backgroundSource = equipped.backgroundKey ? BACKGROUND_ASSETS[equipped.backgroundKey] : null;
  const outfitSource = equipped.outfitKey ? OUTFIT_ASSETS[equipped.outfitKey] : null;
  const accessorySource = equipped.accessoryKey ? ACCESSORY_ASSETS[equipped.accessoryKey] : null;
  const hatSource = equipped.hatKey ? HAT_ASSETS[equipped.hatKey] : null;

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      {backgroundSource && <Image source={backgroundSource} style={StyleSheet.absoluteFill} />}
      <Image source={MONKEY_BASE_ASSET} style={styles.layer} />
      {outfitSource && <Image source={outfitSource} style={styles.layer} />}
      {accessorySource && <Image source={accessorySource} style={styles.layer} />}
      {hatSource && <Image source={hatSource} style={styles.layer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#25313D',
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    resizeMode: 'contain',
  },
});
