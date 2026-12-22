/**
 * What upstream v14.4–v14.6 needs on this fork: upstream code names its own
 * id (`sra2`) as a flag/setting scope, which Foundry refuses here, and its
 * migrations recognise items by names that do not include the Japanese ones.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { compendiumNameOverride, localeText } from '../config/npc-generator-i18n.js';

// @ts-ignore - untyped .mjs module
const { Migration_14_4_2 } = await import('../migration/migration-14.4.2.mjs');
// @ts-ignore - untyped .mjs module
const { Migration_14_5_0 } = await import('../migration/migration-14.5.0.mjs');
// @ts-ignore - untyped .mjs module
const { Migration_14_6_0 } = await import('../migration/migration-14.6.0.mjs');

afterEach(() => vi.unstubAllGlobals());

const sources = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : sources(p);
    return /\.(ts|mjs)$/.test(e.name) ? [p] : [];
  });

describe('package scope', () => {
  it("never uses upstream's id as a flag or setting scope", () => {
    const bad = /(?:[gs]etFlag|unsetFlag)\??\.?\(\s*['"]sra2['"]|settings[^\n]{0,30}\.(?:get|set|register)\(\s*['"]sra2['"]|(?:SCOPE|SYSTEM_ID)\s*=\s*['"]sra2['"]/;
    const hits = sources(path.resolve(__dirname, '..')).filter((f) => bad.test(fs.readFileSync(f, 'utf-8')));
    expect(hits).toEqual([]);
  });
});

describe('migrations on Japanese item names', () => {
  it('14.4.2 turns ショットガン into ライフル, named in Japanese', async () => {
    const pack = {
      documentName: 'Item', metadata: { packageType: 'system' }, collection: 'sra2-ja.anarchy-items-de',
      getIndex: async () => [{ _id: 'x', type: 'specialization', system: { slug: 'spec_rifles' } }],
      getDocument: async () => ({ name: 'Spez: Gewehre', system: {} }),
    };
    vi.stubGlobal('game', { i18n: { lang: 'ja' }, packs: [pack] });
    const m = new Migration_14_4_2();
    const rifles = await m._getRiflesData();
    expect(rifles.name).toBe('専門化：ライフル');
    const item = { id: 'a', type: 'specialization', name: '専門化：ショットガン', system: { slug: '' } };
    expect(m._computeSpecChanges([item], rifles).updates).toEqual([{ _id: 'a', ...rifles }]);
  });

  it.each([['二元生物', 'dualNature'], ['物質化', 'astralBeing'], ['アストラル体', 'astralBeing']])('14.5.0 flags %s', (name, field) => {
    const items = [{ id: 'a', type: 'feat', name, system: { featType: 'power' } }];
    expect(new Migration_14_5_0()._computeFeatUpdates(items)).toEqual([{ _id: 'a', [`system.${field}`]: true }]);
  });

  it.each([
    ['トロール', 'thermographicVision'], ['ドワーフ / Dwarf', 'thermographicVision'],
    ['エルフ', 'lowLightVision'], ['オーク / Ork', 'lowLightVision'],
  ])('14.6.0 gives %s its vision', (name, field) => {
    const items = [{ id: 'a', type: 'metatype', name, system: {} }];
    expect(new Migration_14_6_0()._computeMetatypeUpdates(items)).toEqual([{ _id: 'a', [`system.${field}`]: true }]);
  });
});

describe('German', () => {
  it('gets neither the Japanese generator text nor English names over its own pack', () => {
    vi.stubGlobal('game', { i18n: { lang: 'de', localize: () => 'Spec: Rifles' } });
    expect(localeText('Quiet', '静か')).toBe('Quiet');
    expect(compendiumNameOverride('SPECS', 'spec_rifles')).toBeNull();
  });
});
