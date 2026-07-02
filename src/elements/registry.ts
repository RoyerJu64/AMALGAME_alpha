// Registre data-driven des éléments (CLAUDE.md §4.2).
// Les éléments sont de la DONNÉE typée, jamais du code dans les systèmes.

import type { BiomeId } from '../world/biomes'
import type { TraitVector } from './traits'

export interface Visual {
  color: string // teinte de base (hex)
  emissive?: string
  shape: 'shard' | 'orb' | 'feather' | 'block' | 'bloom'
  particle?: 'sparkle' | 'ember' | 'drift'
}

export interface ElementDef {
  id: string
  name: string
  biomeOrigin: BiomeId
  rarity: number // indicatif : 1 = commun, 3 = rare (le spawn suit elementTable)
  traits: TraitVector
  tags: string[] // 'mineral' | 'organic' | 'ethereal' | …
  visual: Visual
}

export const ELEMENTS: ElementDef[] = [
  {
    id: 'pierre',
    name: 'Pierre',
    biomeOrigin: 'prairie',
    rarity: 1,
    traits: { weight: 0.8, sharp: 0.3 },
    tags: ['mineral'],
    visual: { color: '#9a9a92', shape: 'block' },
  },
  {
    id: 'plume',
    name: 'Plume',
    biomeOrigin: 'prairie',
    rarity: 2,
    traits: { levity: 0.9, weight: -0.6 },
    tags: ['organic'],
    visual: { color: '#f5f2e8', shape: 'feather', particle: 'drift' },
  },
  {
    id: 'bourgeon',
    name: 'Bourgeon',
    biomeOrigin: 'prairie',
    rarity: 2,
    traits: { growth: 0.8, light: 0.2 },
    tags: ['organic'],
    visual: { color: '#69d84f', shape: 'bloom' },
  },
  {
    id: 'silex',
    name: 'Silex',
    biomeOrigin: 'dunes',
    rarity: 1,
    traits: { sharp: 0.8, weight: 0.4 },
    tags: ['mineral'],
    visual: { color: '#5d5348', shape: 'shard' },
  },
  {
    id: 'braise',
    name: 'Braise',
    biomeOrigin: 'dunes',
    rarity: 2,
    traits: { heat: 0.9, light: 0.4 },
    tags: ['mineral'],
    visual: { color: '#e2542c', emissive: '#ff6a00', shape: 'orb', particle: 'ember' },
  },
  {
    id: 'cristal',
    name: 'Cristal',
    biomeOrigin: 'crepuscule',
    rarity: 2,
    traits: { arcane: 0.8, light: 0.7 },
    tags: ['ethereal'],
    visual: { color: '#7fd4ff', emissive: '#4fb8ff', shape: 'shard', particle: 'sparkle' },
  },
  {
    id: 'lueur',
    name: 'Lueur',
    biomeOrigin: 'crepuscule',
    rarity: 2,
    traits: { light: 0.9, levity: 0.3 },
    tags: ['ethereal'],
    visual: { color: '#ffe9a8', emissive: '#ffd166', shape: 'orb', particle: 'sparkle' },
  },
  {
    id: 'givre',
    name: 'Givre',
    biomeOrigin: 'crepuscule',
    rarity: 3,
    traits: { cold: 0.8, arcane: 0.2 },
    tags: ['mineral', 'ethereal'],
    visual: { color: '#cfeef7', shape: 'bloom' },
  },
]

const byId = new Map(ELEMENTS.map((def) => [def.id, def]))

export function getElementDef(id: string): ElementDef {
  const def = byId.get(id)
  if (!def) throw new Error(`Élément inconnu : ${id}`)
  return def
}
