// data.js — every card, enemy, relic and event in Gloambound.
// Pure data: the engine in state.js interprets these tables.

export const RARITY = {
  starter: { label: 'Starter', color: '#9db4c8', weight: 0 },
  common: { label: 'Common', color: '#cfd8dc', weight: 62 },
  uncommon: { label: 'Uncommon', color: '#6fd3e7', weight: 30 },
  rare: { label: 'Rare', color: '#ffc857', weight: 8 },
};

export const CARD_TYPES = {
  attack: { label: 'Attack', hue: '#e4572e', dark: '#7a2a12' },
  skill: { label: 'Skill', hue: '#2e9e8b', dark: '#14524a' },
  power: { label: 'Power', hue: '#8b5cf6', dark: '#452a7a' },
};

// Effect fields the engine understands:
// dmg, hits, aoe, block, draw, energy, vuln, weak, poison, strength,
// dexterity, heal, selfDamage, exhaust, retain, thorns, regen, maxHp,
// gold, randomHits, blockPerCard, dmgPerPoison, vulnerableAll, weakAll.
export const CARDS = {
  // ---- starters ----
  strike: {
    name: 'Lantern Strike', cost: 1, type: 'attack', rarity: 'starter', icon: 'flame',
    text: 'Deal 6 damage.', fx: { dmg: 6 },
    up: { text: 'Deal 9 damage.', fx: { dmg: 9 } },
  },
  guard: {
    name: 'Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield',
    text: 'Gain 5 Block.', fx: { block: 5 },
    up: { text: 'Gain 8 Block.', fx: { block: 8 } },
  },
  bash: {
    name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'starter', icon: 'bell',
    text: 'Deal 8 damage. Apply 2 Vulnerable.', fx: { dmg: 8, vuln: 2 },
    up: { text: 'Deal 10 damage. Apply 3 Vulnerable.', fx: { dmg: 10, vuln: 3 } },
  },
  // ---- commons ----
  ember_jab: {
    name: 'Ember Jab', cost: 0, type: 'attack', rarity: 'common', icon: 'spark',
    text: 'Deal 4 damage.', fx: { dmg: 4 },
    up: { text: 'Deal 6 damage.', fx: { dmg: 6 } },
  },
  cinder_arc: {
    name: 'Cinder Arc', cost: 1, type: 'attack', rarity: 'common', icon: 'arc',
    text: 'Deal 7 damage to ALL enemies.', fx: { dmg: 7, aoe: true },
    up: { text: 'Deal 10 damage to ALL enemies.', fx: { dmg: 10, aoe: true } },
  },
  twin_sparks: {
    name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', icon: 'twin',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } },
  },
  soot_veil: {
    name: 'Soot Veil', cost: 1, type: 'skill', rarity: 'common', icon: 'veil',
    text: 'Gain 7 Block. Apply 1 Weak.', fx: { block: 7, weak: 1 },
    up: { text: 'Gain 9 Block. Apply 2 Weak.', fx: { block: 9, weak: 2 } },
  },
  moth_dust: {
    name: 'Moth Dust', cost: 1, type: 'skill', rarity: 'common', icon: 'moth',
    text: 'Apply 3 Poison.', fx: { poison: 3 },
    up: { text: 'Apply 5 Poison.', fx: { poison: 5 } },
  },
  kindle: {
    name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', icon: 'kindle',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true },
    up: { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } },
  },
  steady_hand: {
    name: 'Steady Hand', cost: 1, type: 'skill', rarity: 'common', icon: 'hand',
    text: 'Gain 5 Block. Draw 1 card.', fx: { block: 5, draw: 1 },
    up: { text: 'Gain 7 Block. Draw 2 cards.', fx: { block: 7, draw: 2 } },
  },
  iron_wick: {
    name: 'Iron Wick', cost: 1, type: 'attack', rarity: 'common', icon: 'wick',
    text: 'Deal 9 damage.', fx: { dmg: 9 },
    up: { text: 'Deal 12 damage.', fx: { dmg: 12 } },
  },
  wax_wall: {
    name: 'Wax Wall', cost: 2, type: 'skill', rarity: 'common', icon: 'wall',
    text: 'Gain 13 Block.', fx: { block: 13 },
    up: { text: 'Gain 17 Block.', fx: { block: 17 } },
  },
  glass_shard: {
    name: 'Glass Shard', cost: 1, type: 'attack', rarity: 'common', icon: 'shard',
    text: 'Deal 5 damage. Apply 2 Vulnerable.', fx: { dmg: 5, vuln: 2 },
    up: { text: 'Deal 7 damage. Apply 3 Vulnerable.', fx: { dmg: 7, vuln: 3 } },
  },
  deep_breath: {
    name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', icon: 'breath',
    text: 'Draw 2 cards.', fx: { draw: 2 },
    up: { text: 'Draw 3 cards.', fx: { draw: 3 } },
  },
  // ---- uncommons ----
  flare_lance: {
    name: 'Flare Lance', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'lance',
    text: 'Deal 16 damage.', fx: { dmg: 16 },
    up: { text: 'Deal 20 damage.', fx: { dmg: 20 } },
  },
  swarm_of_moths: {
    name: 'Swarm of Moths', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'swarm',
    text: 'Deal 3 damage to a random enemy 5 times.', fx: { dmg: 3, randomHits: 5 },
    up: { text: 'Deal 3 damage to a random enemy 7 times.', fx: { dmg: 3, randomHits: 7 } },
  },
  venom_lamp: {
    name: 'Venom Lamp', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'venom',
    text: 'Apply 6 Poison. Exhaust.', fx: { poison: 6, exhaust: true },
    up: { text: 'Apply 9 Poison. Exhaust.', fx: { poison: 9, exhaust: true } },
  },
  oil_slick: {
    name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'oil',
    text: 'Apply 2 Vulnerable and 2 Weak to ALL enemies.', fx: { vulnerableAll: 2, weakAll: 2 },
    up: { text: 'Apply 3 Vulnerable and 3 Weak to ALL enemies.', fx: { vulnerableAll: 3, weakAll: 3 } },
  },
  briar_coat: {
    name: 'Briar Coat', cost: 1, type: 'power', rarity: 'uncommon', icon: 'briar',
    text: 'Gain 3 Thorns.', fx: { thorns: 3 },
    up: { text: 'Gain 5 Thorns.', fx: { thorns: 5 } },
  },
  second_wind: {
    name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind',
    text: 'Heal 6 HP. Exhaust.', fx: { heal: 6, exhaust: true },
    up: { text: 'Heal 10 HP. Exhaust.', fx: { heal: 10, exhaust: true } },
  },
  molten_core: {
    name: 'Molten Core', cost: 1, type: 'power', rarity: 'uncommon', icon: 'core',
    text: 'Gain 2 Strength.', fx: { strength: 2 },
    up: { text: 'Gain 3 Strength.', fx: { strength: 3 } },
  },
  footwork: {
    name: 'Lantern Footwork', cost: 1, type: 'power', rarity: 'uncommon', icon: 'steps',
    text: 'Gain 2 Dexterity.', fx: { dexterity: 2 },
    up: { text: 'Gain 3 Dexterity.', fx: { dexterity: 3 } },
  },
  blood_price: {
    name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'drop',
    text: 'Lose 3 HP. Gain 2 Energy. Draw 1 card.', fx: { selfDamage: 3, energy: 2, draw: 1 },
    up: { text: 'Lose 3 HP. Gain 2 Energy. Draw 2 cards.', fx: { selfDamage: 3, energy: 2, draw: 2 } },
  },
  ricochet: {
    name: 'Ricochet Ember', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'bounce',
    text: 'Deal 6 damage. Draw 1 card.', fx: { dmg: 6, draw: 1 },
    up: { text: 'Deal 8 damage. Draw 1 card.', fx: { dmg: 8, draw: 1 } },
  },
  ash_shield: {
    name: 'Ashen Aegis', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'aegis',
    text: 'Gain 4 Block for each card in your hand.', fx: { blockPerCard: 4 },
    up: { text: 'Gain 6 Block for each card in your hand.', fx: { blockPerCard: 6 } },
  },
  toxin_burst: {
    name: 'Toxin Burst', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'burst',
    text: 'Deal damage equal to twice the target\u2019s Poison.', fx: { dmgPerPoison: 2 },
    up: { text: 'Deal damage equal to three times the target\u2019s Poison.', fx: { dmgPerPoison: 3 } },
  },
  // ---- rares ----
  supernova: {
    name: 'Supernova', cost: 3, type: 'attack', rarity: 'rare', icon: 'nova',
    text: 'Deal 24 damage to ALL enemies. Exhaust.', fx: { dmg: 24, aoe: true, exhaust: true },
    up: { text: 'Deal 32 damage to ALL enemies. Exhaust.', fx: { dmg: 32, aoe: true, exhaust: true } },
  },
  eternal_flame: {
    name: 'Eternal Flame', cost: 2, type: 'power', rarity: 'rare', icon: 'eternal',
    text: 'At the start of your turn, gain 1 Energy.', fx: { energyPerTurn: 1 },
    up: { cost: 1, text: 'At the start of your turn, gain 1 Energy.', fx: { energyPerTurn: 1 } },
  },
  phoenix_heart: {
    name: 'Phoenix Heart', cost: 2, type: 'power', rarity: 'rare', icon: 'heart',
    text: 'Gain 3 Regen. Gain 4 Max HP.', fx: { regen: 3, maxHp: 4 },
    up: { text: 'Gain 4 Regen. Gain 6 Max HP.', fx: { regen: 4, maxHp: 6 } },
  },
  executioner: {
    name: 'Executioner\u2019s Brand', cost: 2, type: 'attack', rarity: 'rare', icon: 'brand',
    text: 'Deal 18 damage. If it kills, gain 20 Gold.', fx: { dmg: 18, goldOnKill: 20 },
    up: { text: 'Deal 24 damage. If it kills, gain 30 Gold.', fx: { dmg: 24, goldOnKill: 30 } },
  },
  grand_design: {
    name: 'Grand Design', cost: 1, type: 'skill', rarity: 'rare', icon: 'design',
    text: 'Draw 3 cards. Gain 1 Energy.', fx: { draw: 3, energy: 1 },
    up: { text: 'Draw 4 cards. Gain 1 Energy.', fx: { draw: 4, energy: 1 } },
  },
  comet_fall: {
    name: 'Comet Fall', cost: 2, type: 'attack', rarity: 'rare', icon: 'comet',
    text: 'Deal 8 damage three times.', fx: { dmg: 8, hits: 3 },
    up: { text: 'Deal 10 damage three times.', fx: { dmg: 10, hits: 3 } },
  },
  mirror_guard: {
    name: 'Mirror Guard', cost: 1, type: 'skill', rarity: 'rare', icon: 'mirror',
    text: 'Gain 10 Block and 4 Thorns. Retain.', fx: { block: 10, thorns: 4, retain: true },
    up: { text: 'Gain 14 Block and 6 Thorns. Retain.', fx: { block: 14, thorns: 6, retain: true } },
  },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'bash', 'ember_jab',
];

export const RELICS = {
  brass_key: { name: 'Brass Key', icon: 'key', text: 'Start each combat with 6 Block.', color: '#ffc857' },
  moth_charm: { name: 'Moth Charm', icon: 'moth', text: 'Draw 1 extra card on turn 1.', color: '#c8b6ff' },
  ember_vial: { name: 'Ember Vial', icon: 'vial', text: 'Heal 4 HP after each combat.', color: '#ff8c69' },
  coin_purse: { name: 'Heavy Purse', icon: 'coin', text: 'Gain 25% more Gold.', color: '#ffd166' },
  whetstone: { name: 'Whetstone', icon: 'stone', text: 'Start each combat with 1 Strength.', color: '#adb5bd' },
  silk_gloves: { name: 'Silk Gloves', icon: 'glove', text: 'Start each combat with 1 Dexterity.', color: '#a7e8bd' },
  thorn_crown: { name: 'Thorn Crown', icon: 'crown', text: 'Start each combat with 3 Thorns.', color: '#95d5b2' },
  cracked_bell: { name: 'Cracked Bell', icon: 'bell', text: 'Enemies start combat with 1 Vulnerable.', color: '#f4a261' },
  oil_flask: { name: 'Oil Flask', icon: 'flask', text: 'Gain 1 Energy on turn 1.', color: '#90e0ef' },
  heart_locket: { name: 'Heart Locket', icon: 'heart', text: '+12 Max HP. Heal 12 HP.', color: '#ff8fab' },
  lucky_die: { name: 'Lucky Die', icon: 'die', text: 'Card rewards offer a 4th choice.', color: '#e0aaff' },
  ash_mantle: { name: 'Ash Mantle', icon: 'mantle', text: 'Take 1 less damage from every hit.', color: '#ced4da' },
};

// Enemy move kinds: attack, attackMulti, block, buff, debuff, poison, summonless charge.
export const ENEMIES = {
  gloam_mite: {
    name: 'Gloam Mite', kind: 'mite', hp: [18, 24], tier: 1, color: '#7fb069',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Nibble' },
      { kind: 'attack', dmg: 8, label: 'Lunge' },
      { kind: 'block', amount: 6, label: 'Curl Up' },
    ],
  },
  candle_bat: {
    name: 'Candle Bat', kind: 'bat', hp: [16, 22], tier: 1, color: '#b565d8',
    moves: [
      { kind: 'attackMulti', dmg: 3, hits: 2, label: 'Wing Slaps' },
      { kind: 'attack', dmg: 7, label: 'Dive' },
      { kind: 'debuff', weak: 1, label: 'Screech' },
    ],
  },
  soot_snail: {
    name: 'Soot Snail', kind: 'snail', hp: [28, 36], tier: 1, color: '#f4a261',
    moves: [
      { kind: 'block', amount: 10, label: 'Shell Guard' },
      { kind: 'attack', dmg: 9, label: 'Body Slam' },
      { kind: 'poison', amount: 2, label: 'Slime Trail' },
    ],
  },
  wax_golem: {
    name: 'Wax Golem', kind: 'golem', hp: [38, 48], tier: 2, color: '#e9c46a',
    moves: [
      { kind: 'attack', dmg: 11, label: 'Melted Fist' },
      { kind: 'buff', strength: 2, label: 'Harden' },
      { kind: 'attack', dmg: 7, label: 'Drip' },
    ],
  },
  spore_shaman: {
    name: 'Spore Shaman', kind: 'shroom', hp: [30, 38], tier: 2, color: '#ef476f',
    moves: [
      { kind: 'poison', amount: 3, label: 'Spore Cloud' },
      { kind: 'attack', dmg: 8, label: 'Staff Bonk' },
      { kind: 'debuff', frail: 1, weak: 1, label: 'Withering Hex' },
    ],
  },
  mirror_wisp: {
    name: 'Mirror Wisp', kind: 'wisp', hp: [24, 30], tier: 2, color: '#90e0ef',
    moves: [
      { kind: 'attackMulti', dmg: 4, hits: 3, label: 'Flicker Strikes' },
      { kind: 'debuff', vulnerable: 2, label: 'Dazzle' },
      { kind: 'attack', dmg: 12, label: 'Beam' },
    ],
  },
  rust_crab: {
    name: 'Rust Crab', kind: 'crab', hp: [42, 52], tier: 2, color: '#e76f51',
    moves: [
      { kind: 'block', amount: 14, label: 'Iron Shell' },
      { kind: 'attack', dmg: 13, label: 'Pincer Crush' },
      { kind: 'attackMulti', dmg: 5, hits: 2, label: 'Snap Snap' },
    ],
  },
  dusk_owl: {
    name: 'Dusk Owl', kind: 'owl', hp: [34, 42], tier: 3, color: '#c8b6ff',
    moves: [
      { kind: 'attack', dmg: 14, label: 'Talon Rake' },
      { kind: 'debuff', weak: 2, label: 'Hypnotic Gaze' },
      { kind: 'attackMulti', dmg: 6, hits: 2, label: 'Silent Wings' },
    ],
  },
  bell_wraith: {
    name: 'Bell Wraith', kind: 'wraith', hp: [46, 56], tier: 3, color: '#a8dadc',
    moves: [
      { kind: 'attack', dmg: 10, label: 'Toll of Pain' },
      { kind: 'buff', strength: 3, label: 'Resonate' },
      { kind: 'attackMulti', dmg: 5, hits: 3, label: 'Echoes' },
    ],
  },
  // elites
  thorn_matriarch: {
    name: 'Thorn Matriarch', kind: 'matriarch', hp: [86, 96], tier: 9, elite: true, color: '#95d5b2',
    moves: [
      { kind: 'attackMulti', dmg: 5, hits: 3, label: 'Vine Lashes' },
      { kind: 'buff', strength: 2, thorns: 2, label: 'Grow Thorns' },
      { kind: 'attack', dmg: 16, label: 'Impale' },
      { kind: 'poison', amount: 4, label: 'Nightshade Kiss' },
    ],
  },
  furnace_knight: {
    name: 'Furnace Knight', kind: 'knight', hp: [98, 110], tier: 9, elite: true, color: '#ff8c69',
    moves: [
      { kind: 'attack', dmg: 17, label: 'Brand Slash' },
      { kind: 'block', amount: 16, label: 'Shield Wall' },
      { kind: 'attackMulti', dmg: 7, hits: 2, label: 'Twin Brands' },
      { kind: 'buff', strength: 3, label: 'Stoke the Furnace' },
    ],
  },
  // boss
  gloam_devourer: {
    name: 'The Gloam Devourer', kind: 'devourer', hp: [175, 185], tier: 10, boss: true, color: '#845ec2',
    moves: [
      { kind: 'attack', dmg: 18, label: 'Devouring Maw' },
      { kind: 'debuff', vulnerable: 2, weak: 1, label: 'Eclipse Stare' },
      { kind: 'attackMulti', dmg: 7, hits: 3, label: 'A Thousand Teeth' },
      { kind: 'buff', strength: 3, block: 12, label: 'Swallow the Light' },
      { kind: 'attack', dmg: 24, label: 'Umbral Slam' },
    ],
  },
};

export const ENCOUNTERS = {
  early: [['gloam_mite'], ['candle_bat', 'gloam_mite'], ['soot_snail'], ['candle_bat', 'candle_bat']],
  mid: [['wax_golem'], ['spore_shaman', 'gloam_mite'], ['mirror_wisp', 'candle_bat'], ['rust_crab'], ['soot_snail', 'spore_shaman']],
  late: [['dusk_owl', 'mirror_wisp'], ['bell_wraith'], ['rust_crab', 'spore_shaman'], ['wax_golem', 'dusk_owl']],
  elite: [['thorn_matriarch'], ['furnace_knight']],
  boss: [['gloam_devourer']],
};

export const EVENTS = [
  {
    id: 'fountain', title: 'The Weeping Fountain', icon: 'fountain',
    body: 'Silver water leaks from a cracked statue of a lantern-keeper. It smells faintly of rain and honey. Something glints at the bottom.',
    choices: [
      { label: 'Drink deeply', detail: 'Heal 18 HP', fx: { heal: 18 } },
      { label: 'Fish out the glint', detail: 'Gain 45 Gold, lose 6 HP', fx: { gold: 45, selfDamage: 6 } },
      { label: 'Leave it be', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of Embers', icon: 'shrine',
    body: 'A ring of banked coals, still warm after a century. An offering bowl waits, blackened by a thousand small sacrifices.',
    choices: [
      { label: 'Offer 8 HP', detail: 'Upgrade a random card', fx: { selfDamage: 8, upgradeRandom: true } },
      { label: 'Offer 30 Gold', detail: 'Gain a random relic', fx: { gold: -30, relic: true, needGold: 30 } },
      { label: 'Warm your hands', detail: 'Heal 6 HP', fx: { heal: 6 } },
    ],
  },
  {
    id: 'moth', title: 'The Pale Moth', icon: 'moth',
    body: 'A moth the size of a cat lands on your lantern and stares, unafraid. Its wings are patterned like an open book.',
    choices: [
      { label: 'Follow it', detail: 'Gain a random Uncommon card', fx: { cardRarity: 'uncommon' } },
      { label: 'Feed it wax', detail: 'Lose 4 HP, gain 60 Gold', fx: { selfDamage: 4, gold: 60 } },
      { label: 'Shoo it away', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'gambler', title: 'The Dice Goblin', icon: 'die',
    body: '\u201COne roll, keeper! Even, I pay double. Odd, well\u2026 the house eats.\u201D The goblin grins with too many teeth.',
    choices: [
      { label: 'Bet 25 Gold', detail: '50%: gain 60 Gold. 50%: lose it', fx: { gamble: 25 }, needGold: 25 },
      { label: 'Bet 50 Gold', detail: '50%: gain 130 Gold. 50%: lose it', fx: { gamble: 50 }, needGold: 50 },
      { label: 'Walk away', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'library', title: 'Drowned Library', icon: 'book',
    body: 'Shelves sag under waterlogged tomes. One book is dry. One book is whispering your name in a voice like turning pages.',
    choices: [
      { label: 'Read the dry book', detail: 'Gain a random Rare card, lose 5 Max HP', fx: { cardRarity: 'rare', maxHp: -5 } },
      { label: 'Burn the whispering book', detail: 'Gain 35 Gold', fx: { gold: 35 } },
      { label: 'Leave quietly', detail: 'Heal 4 HP', fx: { heal: 4 } },
    ],
  },
];

export const NODE_TYPES = {
  fight: { label: 'Battle', icon: 'swords', color: '#e4572e' },
  elite: { label: 'Elite', icon: 'skull', color: '#ef476f' },
  rest: { label: 'Rest Site', icon: 'camp', color: '#95d5b2' },
  shop: { label: 'Merchant', icon: 'coin', color: '#ffd166' },
  event: { label: 'Mystery', icon: 'question', color: '#c8b6ff' },
  treasure: { label: 'Treasure', icon: 'chest', color: '#ffc857' },
  boss: { label: 'The Devourer', icon: 'devourer', color: '#845ec2' },
};

export const STATUS_INFO = {
  vulnerable: { label: 'Vulnerable', color: '#ef476f', text: 'Takes 50% more attack damage' },
  weak: { label: 'Weak', color: '#90e0ef', text: 'Deals 25% less attack damage' },
  poison: { label: 'Poison', color: '#7fb069', text: 'Loses HP at turn start, then decreases' },
  strength: { label: 'Strength', color: '#ff8c69', text: 'Attacks deal +N damage' },
  dexterity: { label: 'Dexterity', color: '#a7e8bd', text: 'Block cards give +N Block' },
  thorns: { label: 'Thorns', color: '#95d5b2', text: 'Attackers take N damage' },
  regen: { label: 'Regen', color: '#ff8fab', text: 'Heals N HP at turn start' },
  frail: { label: 'Frail', color: '#adb5bd', text: 'Gains 25% less Block' },
};
