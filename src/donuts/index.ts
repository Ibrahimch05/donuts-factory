// src/donuts/index.ts
import * as THREE from 'three';
import type { BGSpec } from '../core/background';
import type { LightingPreset } from '../core/lighting';
import type { EnvPreset } from '../core/environment';
import type { BloomOptions } from '../core/postfx';

import { buildGlitter } from './glitter';
import { buildStrawberry } from './strawberry';
import { buildBrulee } from './brulee';
import { buildFootball } from './football';
import { buildKpop } from './kpop';
import { buildFluff } from './fluff';
import { buildEarth } from './earth';
import { buildSpace } from './space';
import { buildIce } from './ice';
import { buildRelic } from './relic';
import { buildRotten } from './rotten';
import { buildPainters } from './painters';
import { buildDontTouch } from './donttouch';
import { buildCluster } from './cluster';

export interface DonutDef {
  id: string;
  name: string;
  shortName: string;
  accent: string;
  /** Prix en dirham marocain (MAD). */
  price: number;
  spinSpeed: number;
  lighting: LightingPreset;
  env: EnvPreset;
  background: BGSpec;
  bloom: BloomOptions;
  outerRadius: number;
  outerPadding?: number;
  build: () => THREE.Group;
}

export const DONUTS: DonutDef[] = [
  // ============================================================
  // ✅ Oreo Dream (ex K-pop) — PLACÉ EN PREMIER
  // ============================================================
  {
    id: 'kpop',                       // ⚠️ NE PAS CHANGER
    name: 'Oreo Dream',               // ✅ ANCIEN : 'K-pop Donut'
    shortName: 'Oreo Dream',          // ✅ ANCIEN : 'K-pop'
    accent: '#3a2418',                // brun chocolat/Oreo
    price: 40,
    spinSpeed: 0.3,
    lighting: 'space',
    env: 'space',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#2a0818' },
        { at: 0.4, color: '#150410' },
        { at: 0.75, color: '#050108' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.65, radius: 0.55, threshold: 0.8 },
    outerRadius: 2.4,
    outerPadding: 1.25,
    build: buildKpop,
  },

  // ============================================================
  // ✅ Bueno Bliss (ex Fluff)
  // ============================================================
  {
    id: 'fluff',                      // ⚠️ NE PAS CHANGER
    name: 'Bueno Bliss',              // ✅ ANCIEN : 'Fluff Donut'
    shortName: 'Bueno Bliss',         // ✅ ANCIEN : 'Fluff'
    accent: '#c8955a',                // noisette Bueno
    price: 35,
    spinSpeed: 0.15,
    lighting: 'space',
    env: 'space',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#2a1a4a' },
        { at: 0.4, color: '#150828' },
        { at: 0.75, color: '#050010' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.08, radius: 0.5, threshold: 0.95 },
    outerRadius: 1.7,
    outerPadding: 1.35,
    build: buildFluff,
  },

  // ============================================================
  // ✅ Framboise (ex Earth)
  // ============================================================
  {
    id: 'earth',                      // ⚠️ NE PAS CHANGER
    name: 'Framboise',                // ✅ ANCIEN : 'Earth Donut'
    shortName: 'Framboise',           // ✅ ANCIEN : 'Earth'
    accent: '#c1121f',                // rouge framboise
    price: 40,
    spinSpeed: 0.15,
    lighting: 'space',
    env: 'space',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#000000' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.2, radius: 0.6, threshold: 0.9 },
    outerRadius: 1.53,
    outerPadding: 1.35,
    build: buildEarth,
  },

  // ============================================================
  // ✅ L'Ube (ex Space)
  // ============================================================
  {
    id: 'space',                      // ⚠️ NE PAS CHANGER
    name: "L'Ube",                    // ✅ ANCIEN : 'Space Donut'
    shortName: "L'Ube",               // ✅ ANCIEN : 'Space'
    accent: '#7b2cbf',                // violet ube
    price: 55,
    spinSpeed: 0.15,
    lighting: 'space',
    env: 'space',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#1a2540' },
        { at: 0.5, color: '#0a0f1f' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.35, radius: 0.6, threshold: 0.85 },
    outerRadius: 1.65,
    outerPadding: 1.4,
    build: buildSpace,
  },

  // ============================================================
  // ✅ Golden Caramel (ex Ice)
  // ============================================================
  {
    id: 'ice',                        // ⚠️ NE PAS CHANGER
    name: 'Golden Caramel',           // ✅ ANCIEN : 'Ice Donut'
    shortName: 'Golden Caramel',      // ✅ ANCIEN : 'Ice'
    accent: '#e0a73c',                // caramel doré
    price: 30,
    spinSpeed: 1.0,
    lighting: 'ice',
    env: 'space',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#1a3a5f' },
        { at: 0.5, color: '#0a1a35' },
        { at: 1.0, color: '#000510' },
      ],
    },
    bloom: { strength: 0.28, radius: 0.55, threshold: 0.85 },
    outerRadius: 2.1,
    outerPadding: 1.3,
    build: buildIce,
  },

  // ============================================================
  // ✅ Vanilla Cloud (ex Don't Touch)
  // ============================================================
  {
    id: 'donttouch',                  // ⚠️ NE PAS CHANGER
    name: 'Vanilla Cloud',            // ✅ ANCIEN : "Don't Touch"
    shortName: 'Vanilla Cloud',       // ✅ ANCIEN : "Don't Touch"
    accent: '#f5efe4',                // crème vanille
    price: 40,
    spinSpeed: 0.18,
    lighting: 'chrome',
    env: 'donttouch',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#1a2540' },
        { at: 0.4, color: '#0c1224' },
        { at: 0.75, color: '#05080f' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.15, radius: 0.4, threshold: 1.1 },
    outerRadius: 1.5,
    outerPadding: 1.4,
    build: buildDontTouch,
  },

  // ============================================================
  // ✅ Nutella Heaven (ex Rotten)
  // ============================================================
  {
    id: 'rotten',                     // ⚠️ NE PAS CHANGER
    name: 'Nutella Heaven',           // ✅ ANCIEN : 'Rotten Donut'
    shortName: 'Nutella Heaven',      // ✅ ANCIEN : 'Rotten'
    accent: '#4a2511',                // brun Nutella
    price: 40,
    spinSpeed: 0.35,
    lighting: 'relic',
    env: 'relic',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#3a4a2a' },
        { at: 0.5, color: '#1a2410' },
        { at: 0.75, color: '#050803' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.16, radius: 0.55, threshold: 0.9 },
    outerRadius: 1.6,
    outerPadding: 1.35,
    build: buildRotten,
  },

  // ============================================================
  // Les autres donuts — inchangés
  // ============================================================
  {
    id: 'glitter',
    name: 'Glitter Donut',
    shortName: 'Glitter',
    accent: '#ff5fa8',
    price: 45,
    spinSpeed: 0.2,
    lighting: 'warm',
    env: 'warm',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#ffc8e0' },
        { at: 0.35, color: '#f5a0c8' },
        { at: 0.7, color: '#e07ab0' },
        { at: 1.0, color: '#c0508c' },
      ],
    },
    bloom: { strength: 0.32, radius: 0.6, threshold: 0.9 },
    outerRadius: 1.64,
    outerPadding: 1.35,
    build: buildGlitter,
  },
  {
    id: 'strawberry',
    name: 'Strawberry Donut',
    shortName: 'Strawberry',
    accent: '#ff2a4a',
    price: 40,
    spinSpeed: 0.15,
    lighting: 'pink',
    env: 'pink',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#88c0d8' },
        { at: 0.5, color: '#5a9cc8' },
        { at: 0.85, color: '#3a70a0' },
        { at: 1.0, color: '#1a4878' },
      ],
    },
    bloom: { strength: 0.15, radius: 0.5, threshold: 1.0 },
    outerRadius: 1.52,
    outerPadding: 1.35,
    build: buildStrawberry,
  },
  {
    id: 'brulee',
    name: 'Brûlée Donut',
    shortName: 'Brûlée',
    accent: '#d89a4a',
    price: 35,
    spinSpeed: 0.15,
    lighting: 'chocolate',
    env: 'warm',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#d8a030' },
        { at: 0.5, color: '#c08820' },
        { at: 1.0, color: '#8a5810' },
      ],
    },
    bloom: { strength: 0.1, radius: 0.55, threshold: 1.0 },
    outerRadius: 1.75,
    outerPadding: 1.45,
    build: buildBrulee,
  },
  {
    id: 'painters',
    name: "Painter's Donut",
    shortName: "Painter's",
    accent: '#f5a030',
    price: 50,
    spinSpeed: 0.32,
    lighting: 'warm',
    env: 'warm',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#f0e8e0' },
        { at: 0.4, color: '#e0d5cc' },
        { at: 0.75, color: '#c0b8b0' },
        { at: 1.0, color: '#8a8580' },
      ],
    },
    bloom: { strength: 0.1, radius: 0.4, threshold: 0.95 },
    outerRadius: 3.0,
    outerPadding: 1.35,
    build: buildPainters,
  },
  {
    id: 'football',
    name: 'Football Donut',
    shortName: 'Football',
    accent: '#a0c8ff',
    price: 30,
    spinSpeed: 0.15,
    lighting: 'space',
    env: 'space',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#3a4552' },
        { at: 0.5, color: '#1e2530' },
        { at: 1.0, color: '#080a10' },
      ],
    },
    bloom: { strength: 0.22, radius: 0.5, threshold: 0.9 },
    outerRadius: 1.7,
    outerPadding: 1.4,
    build: buildFootball,
  },
  {
    id: 'relic',
    name: 'Relic Donut',
    shortName: 'Relic',
    accent: '#c8c0b0',
    price: 35,
    spinSpeed: 0.15,
    lighting: 'relic',
    env: 'relic',
    background: {
      type: 'radial',
      stops: [
        { at: 0.0, color: '#2a4238' },
        { at: 0.4, color: '#152820' },
        { at: 0.75, color: '#08140e' },
        { at: 1.0, color: '#000000' },
      ],
    },
    bloom: { strength: 0.25, radius: 0.6, threshold: 0.9 },
    outerRadius: 1.85,
    outerPadding: 1.45,
    build: buildRelic,
  },
  {
    id: 'cluster',
    name: 'Cluster Donut',
    shortName: 'Cluster',
    accent: '#ff5599',
    price: 35,
    spinSpeed: 0.03,
    lighting: 'warm',
    env: 'pink',
    background: {
      type: 'linear',
      vertical: true,
      stops: [
        { at: 0.0, color: '#e8b8d8' },
        { at: 0.5, color: '#c898b8' },
        { at: 1.0, color: '#8868a8' },
      ],
    },
    bloom: { strength: 0.1, radius: 0.4, threshold: 1.05 },
    outerRadius: 5.5,
    outerPadding: 1.25,
    build: () => buildCluster().group,
  },
];

export function findDonut(id: string): DonutDef | undefined {
  return DONUTS.find((d) => d.id === id);
}