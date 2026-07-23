import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { XpBar } from '../src/components/XpBar';

test('shows the current level and xp progress text', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<XpBar level={3} xpIntoLevel={40} xpNeededForNextLevel={100} />);
  });
  const rendered = JSON.stringify(tree!.toJSON());
  expect(rendered).toContain('Nivel');
  expect(rendered).toContain('3');
  expect(rendered).toContain('40');
  expect(rendered).toContain('100');
  expect(rendered).toContain('XP');
});

test('fills 40% of the bar when 40 of 100 xp into the level', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<XpBar level={1} xpIntoLevel={40} xpNeededForNextLevel={100} />);
  });
  const rendered = JSON.stringify(tree!.toJSON());
  expect(rendered).toContain('"width":"40%"');
});
