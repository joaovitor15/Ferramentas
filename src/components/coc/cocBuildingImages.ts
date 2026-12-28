/**
 * Explicit registry of level-specific Clash of Clans building/entity artwork.
 * Keeping an explicit map avoids 404 requests for levels without uploaded images.
 */
const AVAILABLE_COC_ENTITY_IMAGES: Partial<
  Record<number, Partial<Record<number, string>>>
> = {
  // Pet House / Casa dos Animais (Home Village)
  1000068: {
    1: '/assets/coc/buildings/pet_house/lv1.webp',
    2: '/assets/coc/buildings/pet_house/lv2.webp',
    3: '/assets/coc/buildings/pet_house/lv3.webp',
    4: '/assets/coc/buildings/pet_house/lv4.webp',
    5: '/assets/coc/buildings/pet_house/lv5.webp',
    6: '/assets/coc/buildings/pet_house/lv6.webp',
    7: '/assets/coc/buildings/pet_house/lv7.webp',
    8: '/assets/coc/buildings/pet_house/lv8.webp',
    9: '/assets/coc/buildings/pet_house/lv9.webp',
    10: '/assets/coc/buildings/pet_house/lv10.webp',
    11: '/assets/coc/buildings/pet_house/lv11.webp',
    12: '/assets/coc/buildings/pet_house/lv12.webp',
  },
  // Cannon / Canhão (Home Village — levels 1–21 complete)
  1000008: {
    1: '/assets/coc/buildings/cannon/lv1.webp',
    2: '/assets/coc/buildings/cannon/lv2.webp',
    3: '/assets/coc/buildings/cannon/lv3.webp',
    4: '/assets/coc/buildings/cannon/lv4.webp',
    5: '/assets/coc/buildings/cannon/lv5.webp',
    6: '/assets/coc/buildings/cannon/lv6.webp',
    7: '/assets/coc/buildings/cannon/lv7.webp',
    8: '/assets/coc/buildings/cannon/lv8.webp',
    9: '/assets/coc/buildings/cannon/lv9.webp',
    10: '/assets/coc/buildings/cannon/lv10.webp',
    11: '/assets/coc/buildings/cannon/lv11.webp',
    12: '/assets/coc/buildings/cannon/lv12.webp',
    13: '/assets/coc/buildings/cannon/lv13.webp',
    14: '/assets/coc/buildings/cannon/lv14.webp',
    15: '/assets/coc/buildings/cannon/lv15.webp',
    16: '/assets/coc/buildings/cannon/lv16.webp',
    17: '/assets/coc/buildings/cannon/lv17.webp',
    18: '/assets/coc/buildings/cannon/lv18.webp',
    19: '/assets/coc/buildings/cannon/lv19.webp',
    20: '/assets/coc/buildings/cannon/lv20.webp',
    21: '/assets/coc/buildings/cannon/lv21.webp',
  },
  // Ricochet Cannon / Canhão Ricochete (Home Village — levels 1–5 complete)
  1000085: {
    1: '/assets/coc/buildings/ricochet_cannon/lv1.webp',
    2: '/assets/coc/buildings/ricochet_cannon/lv2.webp',
    3: '/assets/coc/buildings/ricochet_cannon/lv3.webp',
    4: '/assets/coc/buildings/ricochet_cannon/lv4.webp',
    5: '/assets/coc/buildings/ricochet_cannon/lv5.webp',
  },
  // Double Cannon / Canhão Duplo (Builder Base — levels 1–10 complete)
  1000041: {
    1: '/assets/coc/buildings/double_cannon/lv1.webp',
    2: '/assets/coc/buildings/double_cannon/lv2.webp',
    3: '/assets/coc/buildings/double_cannon/lv3.webp',
    4: '/assets/coc/buildings/double_cannon/lv4.webp',
    5: '/assets/coc/buildings/double_cannon/lv5.webp',
    6: '/assets/coc/buildings/double_cannon/lv6.webp',
    7: '/assets/coc/buildings/double_cannon/lv7.webp',
    8: '/assets/coc/buildings/double_cannon/lv8.webp',
    9: '/assets/coc/buildings/double_cannon/lv9.webp',
    10: '/assets/coc/buildings/double_cannon/lv10.webp',
  },
  // Giant Cannon / Canhão Gigante (Builder Base — level 3 pending)
  1000057: {
    1: '/assets/coc/buildings/giant_cannon/lv1.webp',
    2: '/assets/coc/buildings/giant_cannon/lv2.webp',
    4: '/assets/coc/buildings/giant_cannon/lv4.webp',
    5: '/assets/coc/buildings/giant_cannon/lv5.webp',
    6: '/assets/coc/buildings/giant_cannon/lv6.webp',
    7: '/assets/coc/buildings/giant_cannon/lv7.webp',
    8: '/assets/coc/buildings/giant_cannon/lv8.webp',
    9: '/assets/coc/buildings/giant_cannon/lv9.webp',
    10: '/assets/coc/buildings/giant_cannon/lv10.webp',
  },
};

/**
 * Explicit registry of level-independent Clash of Clans entity artwork
 * (e.g., Heroes and Hero Pets that keep the same appearance across all levels).
 */
const AVAILABLE_COC_FLAT_IMAGES: Partial<Record<number, string>> = {
  // Heroes (Home Village)
  28000000: '/assets/coc/heroes/barbarian_king.webp',
  28000001: '/assets/coc/heroes/archer_queen.webp',
  28000002: '/assets/coc/heroes/grand_warden.webp',
  28000004: '/assets/coc/heroes/royal_champion.webp',
  28000006: '/assets/coc/heroes/minion_prince.webp',
  28000007: '/assets/coc/heroes/dragon_duke.webp',

  // Heroes (Builder Base)
  28000003: '/assets/coc/heroes/battle_machine.webp',
  28000005: '/assets/coc/heroes/battle_copter.webp',

  // Hero Pets (Home Village)
  73000000: '/assets/coc/pets/lassi.webp',
  73000001: '/assets/coc/pets/mighty_yak.webp',
  73000002: '/assets/coc/pets/electro_owl.webp',
  73000003: '/assets/coc/pets/unicorn.webp',
  73000004: '/assets/coc/pets/phoenix.webp',
  73000007: '/assets/coc/pets/poison_lizard.webp',
  73000008: '/assets/coc/pets/diggy.webp',
  73000009: '/assets/coc/pets/frosty.webp',
  73000010: '/assets/coc/pets/spirit_fox.webp',
  73000011: '/assets/coc/pets/angry_jelly.webp',
  73000016: '/assets/coc/pets/sneezy.webp',
  73000017: '/assets/coc/pets/greedy_raven.webp',

  // Squads (Home Village)
  4000195: '/assets/coc/squads/barch_squad.webp',
  4000196: '/assets/coc/squads/giant_wizard_squad.webp',
  4000197: '/assets/coc/squads/wall_breaker_squad.webp',
  4000198: '/assets/coc/squads/minion_squad.webp',
  4000199: '/assets/coc/squads/balloon_squad.webp',
  4000200: '/assets/coc/squads/golem_witch_squad.webp',
  4000201: '/assets/coc/squads/hog_rider_squad.webp',
  4000202: '/assets/coc/squads/miner_squad.webp',
  4000203: '/assets/coc/squads/healer_squad.webp',
  4000204: '/assets/coc/squads/pekka_titan_squad.webp',
  4000205: '/assets/coc/squads/dragons_squad.webp',
  4000206: '/assets/coc/squads/baby_dragon_squad.webp',
};

export function getCocEntityImageSrc(
  itemId: number,
  level: number,
): string | null {
  const byLevel = AVAILABLE_COC_ENTITY_IMAGES[itemId];
  if (byLevel) return byLevel[level] ?? null;
  return AVAILABLE_COC_FLAT_IMAGES[itemId] ?? null;
}
