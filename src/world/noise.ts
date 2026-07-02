// Phase 2 — wrappers simplex-noise, seedés via core/rng :
//  - couche basse fréquence « humidité/température » → carte de biomes ;
//  - couche plus haute fréquence → petites variations d'élévation
//    (lanes surélevées façon Crossy Road).
// createNoise2D(createRng(`${seed}:biome`)) garantit le déterminisme.

export {}
