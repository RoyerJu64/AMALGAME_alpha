// Le vocabulaire commun du jeu : tout (éléments, combinaisons, héros)
// s'exprime dans ce même espace de traits normalisés ~[-1, 1].

export type TraitKey =
  | 'heat'
  | 'cold'
  | 'weight'
  | 'levity'
  | 'sharp'
  | 'arcane'
  | 'growth'
  | 'light'

export type TraitVector = Partial<Record<TraitKey, number>>

// Phase 4 — mix(a, b, weightA?) : moyenne pondérée clampée [-1, 1]
// (fonction pure, testée — c'est le cœur du moteur de combinaison).
