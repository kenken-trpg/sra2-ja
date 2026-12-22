import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { registerEnhancedVisionCanvasClasses } = await import('../canvas/enhanced-vision.js');

/**
 * Low-light vision is tested when Foundry's own visibility test, and the rule
 * hiding astral forms, both said no. It must not reveal an astral form to a
 * viewer who does not perceive the astral plane.
 */
const ELF = { type: 'metatype', system: { lowLightVision: true } };
const TROLL = { type: 'metatype', system: { thermographicVision: true } };

let Token: any;
let placeables: any[];
let blocked: boolean;

/** Foundry's detection and vision modes, reduced to "in line of sight" */
class Mode {
  static DETECTION_TYPES = { SIGHT: 0 };
  static LIGHTING_LEVELS = { DIM: 1, BRIGHT: 2 };
  static LIGHTING_VISIBILITY = { REQUIRED: 2 };
  static getDetectionFilter() { return undefined; }
  _canDetect(_source: any, _target: any, _level: any) { return true; }
  testVisibility(source: any, _settings: any, config: any) { return this._canDetect(source, config.object, null); }
}

function makeToken(id: string, opts: { items?: any[]; astralState?: string; form?: boolean; controlled?: boolean } = {}) {
  const token = new Token();
  Object.assign(token, {
    id,
    controlled: opts.controlled ?? false,
    isOwner: true,
    center: { x: 0, y: 0 },
    actor: { type: 'character', system: { astralState: opts.astralState ?? 'physical' }, items: opts.items ?? [] },
    document: {
      id,
      hidden: false,
      sight: { enabled: true, visionMode: 'basic' },
      detectionModes: {},
      getFlag: (scope: string, key: string) =>
        opts.form && scope === 'sra2-ja' && key === 'astralForm' ? { bodyTokenId: 'body' } : undefined,
      getVisibilityTestPoints: () => [],
    },
  });
  placeables.push(token);
  return token;
}

beforeEach(() => {
  placeables = [];
  blocked = false;
  // Stands for Foundry's Token plus the astral rule: nothing shows this token
  class HiddenToken {
    get isVisible() { return false; }
    _getVisionSourceData() { return {}; }
  }
  vi.stubGlobal('foundry', { ...(globalThis as any).foundry, canvas: { perception: { DetectionMode: Mode, VisionMode: Mode } } });
  vi.stubGlobal('PIXI', { Filter: class {} });
  vi.stubGlobal('ui', {});
  vi.stubGlobal('game', { user: { isGM: true }, settings: { get: () => true } });
  vi.stubGlobal('CONFIG', {
    Token: { objectClass: HiddenToken },
    Canvas: {
      detectionModes: {}, visionModes: {}, doorControlClass: class {},
      polygonBackends: { move: { testCollision: () => blocked }, sight: { testCollision: () => blocked } },
    },
  });
  vi.stubGlobal('canvas', {
    environment: { darknessLevel: 0.5 },
    visibility: { tokenVision: true, _createVisibilityTestConfig: (_p: any, o: any) => ({ object: o.object }) },
    tokens: { get placeables() { return placeables; } },
    effects: {
      get visionSources() { return placeables.filter(t => t.controlled).map(object => ({ active: true, object })); },
    },
  });
  registerEnhancedVisionCanvasClasses();
  Token = (globalThis as any).CONFIG.Token.objectClass;
});
afterEach(() => vi.unstubAllGlobals());

describe('low-light vision and astral forms', () => {
  it('still shows a physical token', () => {
    makeToken('elf', { items: [ELF], controlled: true });
    expect(makeToken('ganger').isVisible).toBe(true);
  });

  it('does not show a spirit in astral form, nor the form of a projection', () => {
    makeToken('elf', { items: [ELF], controlled: true });
    expect(makeToken('spirit', { astralState: 'astral' }).isVisible).toBe(false);
    expect(makeToken('form', { astralState: 'projection', form: true }).isVisible).toBe(false);
  });

  it('shows the spirit again once it materialises', () => {
    makeToken('elf', { items: [ELF], controlled: true });
    const spirit = makeToken('spirit', { astralState: 'astral' });
    spirit.actor.system.astralState = 'physical';
    expect(spirit.isVisible).toBe(true);
  });

  it('leaves the astral form visible to an elf who perceives the astral plane', () => {
    makeToken('elf', { items: [ELF], astralState: 'perception', controlled: true });
    expect(makeToken('spirit', { astralState: 'astral' }).isVisible).toBe(true);
  });

  it('hides it from that elf too behind something solid, such as a window', () => {
    makeToken('elf', { items: [ELF], astralState: 'perception', controlled: true });
    blocked = true;
    expect(makeToken('spirit', { astralState: 'astral' }).isVisible).toBe(false);
  });

  it('thermographic vision does not show it either', () => {
    makeToken('troll', { items: [TROLL], controlled: true });
    expect(makeToken('spirit', { astralState: 'astral' }).isVisible).toBe(false);
  });
});
