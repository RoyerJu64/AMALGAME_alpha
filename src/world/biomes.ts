// Registre des biomes, data-driven (CLAUDE.md §4.3).
// Phase 2 : 3 biomes placeholder (palettes distinctes) pour valider la
// boucle île → portail → île. elementTable/propDensity remplis en Phase 3.

export type BiomeId = 'prairie' | 'dunes' | 'crepuscule'

export interface BiomePalette {
  ground: string
  prop: string
  accent: string
  sky: string
}

export interface BiomeDef {
  id: BiomeId
  name: string
  palette: BiomePalette
  noise: { biomeScale: number; reliefScale: number }
  elementTable: Array<{ elementId: string; weight: number }>
  propDensity: number
}

export const BIOMES: BiomeDef[] = [
  {
    id: 'prairie',
    name: 'Prairie',
    palette: { ground: '#7cc153', prop: '#4f9e3e', accent: '#e56f4a', sky: '#a7d7e8' },
    noise: { biomeScale: 0.12, reliefScale: 0.055 },
    elementTable: [
      { elementId: 'pierre', weight: 5 },
      { elementId: 'plume', weight: 3 },
      { elementId: 'bourgeon', weight: 2 },
    ],
    propDensity: 0,
  },
  {
    id: 'dunes',
    name: 'Dunes',
    palette: { ground: '#e5c377', prop: '#c99a52', accent: '#3fa8bd', sky: '#f3ddae' },
    noise: { biomeScale: 0.12, reliefScale: 0.055 },
    elementTable: [
      { elementId: 'silex', weight: 5 },
      { elementId: 'braise', weight: 3 },
      { elementId: 'pierre', weight: 2 },
    ],
    propDensity: 0,
  },
  {
    id: 'crepuscule',
    name: 'Crépuscule',
    palette: { ground: '#9c88d6', prop: '#6f5bb5', accent: '#ffd166', sky: '#d9c8ef' },
    noise: { biomeScale: 0.12, reliefScale: 0.055 },
    elementTable: [
      { elementId: 'cristal', weight: 4 },
      { elementId: 'lueur', weight: 3 },
      { elementId: 'givre', weight: 3 },
    ],
    propDensity: 0,
  },
]

/** Biome du n-ième îlot visité (cycle sur le registre pour l'instant). */
export function biomeAt(index: number): BiomeDef {
  return BIOMES[((index % BIOMES.length) + BIOMES.length) % BIOMES.length]
}
