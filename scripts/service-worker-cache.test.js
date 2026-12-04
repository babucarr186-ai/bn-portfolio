import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

const source = readFileSync('public/service-worker.js', 'utf8');

it('removes only obsolete store caches when an installed worker updates', async () => {
  const prefix = 'uncle-apple-store:/shop/:';
  const keep = [prefix + 'core-v8-wood', prefix + 'runtime-v8-wood', prefix + 'images-v8-wood',
    'uncle-apple-store:/other/:core-v6', 'staff-dashboard', 'images-user-uploads'];
  const obsolete = [prefix + 'core-v5', 'core-v6-20261022-product-cards',
    'runtime-v6-20261022-product-cards', 'images-v6-20261022-product-cards'];
  const entries = new Set([...keep, ...obsolete]);
  const handlers = new Map();
  const claim = vi.fn();
  runInNewContext(source, {
    URL,
    self: {
      registration: { scope: 'https://example.test/shop/' },
      addEventListener: (name, fn) => handlers.set(name, fn),
      clients: { claim },
    },
    caches: { keys: async () => [...entries], delete: key => entries.delete(key) },
  });
  let activation;
  handlers.get('activate')({ waitUntil: promise => { activation = promise; } });
  await activation;
  expect([...entries]).toEqual(keep);
  expect(claim).toHaveBeenCalledOnce();
});
