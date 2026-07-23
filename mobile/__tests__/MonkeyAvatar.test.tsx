import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Image } from 'react-native';
import { MonkeyAvatar } from '../src/components/MonkeyAvatar/MonkeyAvatar';

test('renders only the base layer when nothing is equipped', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<MonkeyAvatar equipped={{}} />);
  });
  const images = tree!.root.findAllByType(Image);
  expect(images).toHaveLength(1);
});

test('renders one layer per equipped slot', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <MonkeyAvatar
        equipped={{
          hatKey: 'hat_cap',
          outfitKey: 'outfit_tracksuit',
          backgroundKey: 'background_city',
          accessoryKey: 'accessory_glasses',
        }}
      />
    );
  });
  const images = tree!.root.findAllByType(Image);
  expect(images).toHaveLength(5); // background + base + outfit + accessory + hat
});
