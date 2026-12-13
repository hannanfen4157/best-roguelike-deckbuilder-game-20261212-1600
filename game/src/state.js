// state.js — run generation, the branching map, and the combat engine.
// Everything here is deterministic given a seed: the same seed always
// builds the same map, shuffles the same deck, and rolls the same rewards.

import { CARDS, ENEMIES, ENCOUNTERS, EVENTS, RELICS, STARTER_DECK } from './data.js';

// ------------------------------------------------------------------ RNG
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    chance(p) { return next() < p; },
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
    weighted(entries) {
      // entries: [[value, weight], ...]
      let total = 0;
      for (const [, w] of entries) total += w;
      let roll = next() * total;
      for (const [v, w] of entries) {
        roll -= w;
        if (roll <= 0) return v;
      }
      return entries[entries.length - 1][0];
    },
  };
}

let uidCounter = 1;
export function makeCard(id, upgraded) {
  return { id, up: !!upgraded, uid: uidCounter++ };
}

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  return {
    ...base,
    name: base.name + '+',
    cost: base.up.cost !== undefined ? base.up.cost : base.cost,
    text: base.up.text,
    fx: base.up.fx,
  };
}

export function cardNeedsTarget(inst) {
  const fx = cardDef(inst).fx;
  return !!(fx.dmg || fx.poison || fx.vuln || fx.weak || fx.dmgPerPoison) && !fx.aoe && !fx.randomHits;
}

// ------------------------------------------------------------------ map
const MAP_ROWS = 12; // plus the boss row on top

function nodeTypeFor(rng, row) {
  if (row === 0) return 'fight';
  if (row === MAP_ROWS - 1) return 'rest';
  if (row === 5) return rng.chance(0.6) ? 'treasure' : 'event';
  const entries = [
    ['fight', 46],
    ['event', 16],
    ['rest', 12],
    ['shop', 10],
  ];
  if (row >= 3) entries.push(['elite', 13]);
  return rng.weighted(entries);
}

export function generateMap(rng) {
  const rows = [];
  const nodes = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === 0 ? 3 : rng.int(2, 4);
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      const node = {
        id: 'n' + row + '_' + col,
        row,
        col,
        // jittered horizontal slot, 0..1 across the map
        x: count === 1 ? 0.5 : 0.12 + (0.76 * col) / (count - 1) + (rng.next() - 0.5) * 0.05,
        type: nodeTypeFor(rng, row),
        links: [],
        visited: false,
      };
      rowNodes.push(node);
      nodes.push(node);
    }
    rows.push(rowNodes);
  }
  const boss = {
    id: 'boss', row: MAP_ROWS, col: 0, x: 0.5, type: 'boss', links: [], visited: false,
  };
  rows.push([boss]);
  nodes.push(boss);

  // Connect each node to 1-2 nearest nodes in the next row, then make sure
  // every node in the next row has at least one incoming path.
  for (let row = 0; row < rows.length - 1; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.links.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.links.push(sorted[1].id);
    }
    for (const target of above) {
      const hasIncoming = here.some((n) => n.links.includes(target.id));
      if (!hasIncoming) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.links.push(target.id);
      }
    }
  }
  return { rows, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

export function availableNodes(run) {
  if (!run.currentNodeId) return run.map.rows[0].map((n) => n.id);
  const current = run.map.byId[run.currentNodeId];
  return current ? current.links.slice() : [];
}

// ------------------------------------------------------------------ run
export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    stats: {
      fightsWon: 0, elitesSlain: 0, cardsPlayed: 0, damageDealt: 0,
      damageTaken: 0, goldEarned: 0, turnsTaken: 0, biggestHit: 0,
    },
    over: false,
    won: false,
  };
  return run;
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainGold(run, amount) {
  let gained = amount;
  if (amount > 0 && hasRelic(run, 'coin_purse')) gained = Math.round(amount * 1.25);
  run.gold = Math.max(0, run.gold + gained);
  if (gained > 0) run.stats.goldEarned += gained;
  return gained;
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function rollRelic(run) {
  const owned = new Set(run.relics);
  const pool = Object.keys(RELICS).filter((id) => !owned.has(id));
  if (!pool.length) return null;
  return run.rng.pick(pool);
}

export function grantRelic(run, id) {
  if (!id || hasRelic(run, id)) return false;
  run.relics.push(id);
  if (id === 'heart_locket') {
    run.maxHp += 12;
    heal(run, 12);
  }
  return true;
}

export function rollCardRewards(run, count, elite) {
  const pool = Object.entries(CARDS).filter(([, c]) => c.rarity !== 'starter');
  const chosen = [];
  const seen = new Set();
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = run.rng.weighted([
      ['common', elite ? 34 : 62],
      ['uncommon', elite ? 44 : 30],
      ['rare', elite ? 22 : 8],
    ]);
    const ofRarity = pool.filter(([id, c]) => c.rarity === rarity && !seen.has(id));
    if (!ofRarity.length) continue;
    const [id] = run.rng.pick(ofRarity);
    seen.add(id);
    chosen.push(makeCard(id, run.rng.chance(0.12)));
  }
  return chosen;
}

export function randomCardOfRarity(run, rarity) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
  return makeCard(run.rng.pick(pool), false);
}

// ------------------------------------------------------------------ combat
function makeEnemy(run, id, floorScale) {
  const def = ENEMIES[id];
  const hp = run.rng.int(def.hp[0], def.hp[1]) + Math.floor(floorScale);
  return {
    id,
    name: def.name,
    kind: def.kind,
    color: def.color,
    elite: !!def.elite,
    boss: !!def.boss,
    hp,
    maxHp: hp,
    block: 0,
    statuses: {},
    intent: null,
    lastMove: -1,
    moveStreak: 0,
    flash: 0,
    lunge: 0,
  };
}

function chooseIntent(run, enemy) {
  const def = ENEMIES[enemy.id];
  let idx = run.rng.int(0, def.moves.length - 1);
  if (idx === enemy.lastMove && enemy.moveStreak >= 2) {
    idx = (idx + 1) % def.moves.length;
  }
  enemy.moveStreak = idx === enemy.lastMove ? enemy.moveStreak + 1 : 1;
  enemy.lastMove = idx;
  enemy.intent = { ...def.moves[idx] };
  return enemy.intent;
}

export function encounterFor(run, nodeType) {
  const floor = run.floor;
  if (nodeType === 'boss') return ENCOUNTERS.boss[0].slice();
  if (nodeType === 'elite') return run.rng.pick(ENCOUNTERS.elite).slice();
  const table = floor <= 3 ? ENCOUNTERS.early : floor <= 7 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  return run.rng.pick(table).slice();
}

export function startCombat(run, enemyIds, nodeType) {
  const scale = Math.max(0, run.floor - 4) * 1.2;
  const combat = {
    nodeType,
    enemies: enemyIds.map((id) => makeEnemy(run, id, ENEMIES[id].boss || ENEMIES[id].elite ? 0 : scale)),
    drawPile: run.rng.shuffle(run.deck.slice()),
    hand: [],
    discard: [],
    exhaust: [],
    energy: 3,
    maxEnergy: 3,
    energyPerTurn: 0,
    block: 0,
    statuses: {},
    turn: 0,
    log: [],
    over: false,
    won: false,
    cardsPlayedThisTurn: 0,
  };
  if (hasRelic(run, 'brass_key')) combat.block += 6;
  if (hasRelic(run, 'whetstone')) addStatus(combat.statuses, 'strength', 1);
  if (hasRelic(run, 'silk_gloves')) addStatus(combat.statuses, 'dexterity', 1);
  if (hasRelic(run, 'thorn_crown')) addStatus(combat.statuses, 'thorns', 3);
  if (hasRelic(run, 'cracked_bell')) {
    for (const e of combat.enemies) addStatus(e.statuses, 'vulnerable', 1);
  }
  for (const e of combat.enemies) chooseIntent(run, e);
  return combat;
}

export function addStatus(statuses, key, amount) {
  if (!amount) return;
  statuses[key] = (statuses[key] || 0) + amount;
  if (statuses[key] <= 0) delete statuses[key];
}

function logLine(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 6) combat.log.shift();
}

export function drawCards(run, combat, count, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) break;
      combat.drawPile = run.rng.shuffle(combat.discard);
      combat.discard = [];
      logLine(combat, 'Shuffled the discard pile into the deck.');
    }
    const card = combat.drawPile.pop();
    combat.hand.push(card);
    if (events) events.push({ kind: 'draw', card });
  }
}

export function startPlayerTurn(run, combat, events) {
  combat.turn += 1;
  run.stats.turnsTaken += 1;
  combat.cardsPlayedThisTurn = 0;
  // poison ticks on enemies, regen ticks on the player
  for (const enemy of combat.enemies) {
    if (enemy.hp > 0 && enemy.statuses.poison) {
      const dmg = enemy.statuses.poison;
      enemy.hp -= dmg;
      enemy.flash = 1;
      events.push({ kind: 'damage', target: enemy, amount: dmg, poison: true });
      logLine(combat, enemy.name + ' takes ' + dmg + ' poison damage.');
      addStatus(enemy.statuses, 'poison', -1);
    }
  }
  if (combat.statuses.poison) {
    run.hp -= combat.statuses.poison;
    events.push({ kind: 'damage', target: 'player', amount: combat.statuses.poison, poison: true });
    addStatus(combat.statuses, 'poison', -1);
  }
  if (combat.statuses.regen) {
    const healed = heal(run, combat.statuses.regen);
    if (healed) events.push({ kind: 'heal', target: 'player', amount: healed });
    addStatus(combat.statuses, 'regen', -1);
  }
  if (combat.turn > 1) combat.block = 0;
  combat.energy = combat.maxEnergy + combat.energyPerTurn;
  if (combat.turn === 1 && hasRelic(run, 'oil_flask')) combat.energy += 1;
  const drawCount = 5 + (combat.turn === 1 && hasRelic(run, 'moth_charm') ? 1 : 0);
  drawCards(run, combat, drawCount, events);
  checkCombatEnd(run, combat, events);
}

function attackDamage(attackerStatuses, defenderStatuses, base) {
  let dmg = base + (attackerStatuses.strength || 0);
  if (attackerStatuses.weak) dmg = Math.floor(dmg * 0.75);
  if (defenderStatuses.vulnerable) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function hurtEnemy(run, combat, enemy, rawDamage, events, opts) {
  if (enemy.hp <= 0) return 0;
  let dmg = rawDamage;
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = 1;
  run.stats.damageDealt += dmg;
  run.stats.biggestHit = Math.max(run.stats.biggestHit, dmg);
  events.push({ kind: 'damage', target: enemy, amount: dmg, blocked });
  if (dmg > 0) logLine(combat, enemy.name + ' takes ' + dmg + ' damage.');
  else if (blocked > 0) logLine(combat, enemy.name + ' blocks ' + blocked + '.');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    events.push({ kind: 'death', target: enemy });
    logLine(combat, enemy.name + ' is extinguished!');
    if (opts && opts.goldOnKill) {
      const gained = gainGold(run, opts.goldOnKill);
      events.push({ kind: 'gold', amount: gained });
    }
  }
  return dmg;
}

function hurtPlayer(run, combat, rawDamage, events, attacker) {
  let dmg = rawDamage;
  if (hasRelic(run, 'ash_mantle') && dmg > 0) dmg = Math.max(0, dmg - 1);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  run.stats.damageTaken += dmg;
  events.push({ kind: 'damage', target: 'player', amount: dmg, blocked });
  if (dmg > 0) logLine(combat, 'You take ' + dmg + ' damage.');
  else if (blocked > 0) logLine(combat, 'Your Block absorbs ' + blocked + '.');
  if (attacker && combat.statuses.thorns && attacker.hp > 0) {
    hurtEnemy(run, combat, attacker, combat.statuses.thorns, events);
    logLine(combat, 'Thorns bite ' + attacker.name + '.');
  }
  return dmg;
}

export function playCard(run, combat, handIndex, targetIndex, events) {
  const inst = combat.hand[handIndex];
  if (!inst || combat.over) return false;
  const def = cardDef(inst);
  if (def.cost > combat.energy) return false;
  const fx = def.fx;
  const alive = combat.enemies.filter((e) => e.hp > 0);
  let target = null;
  if (cardNeedsTarget(inst)) {
    target = combat.enemies[targetIndex];
    if (!target || target.hp <= 0) target = alive[0];
    if (!target) return false;
  }
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayedThisTurn += 1;
  run.stats.cardsPlayed += 1;
  events.push({ kind: 'play', card: inst, target });
  logLine(combat, 'Played ' + def.name + '.');

  const strike = (enemy, base) => {
    const dmg = attackDamage(combat.statuses, enemy.statuses, base);
    hurtEnemy(run, combat, enemy, dmg, events, fx);
  };

  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (fx.aoe) {
        for (const e of combat.enemies) if (e.hp > 0) strike(e, fx.dmg);
      } else if (target && target.hp > 0) {
        strike(target, fx.dmg);
      }
    }
  }
  if (fx.randomHits) {
    for (let h = 0; h < fx.randomHits; h++) {
      const pool = combat.enemies.filter((e) => e.hp > 0);
      if (!pool.length) break;
      strike(run.rng.pick(pool), fx.dmg || 3);
    }
  }
  if (fx.dmgPerPoison && target) {
    const poison = target.statuses.poison || 0;
    const dmg = attackDamage(combat.statuses, target.statuses, poison * fx.dmgPerPoison);
    hurtEnemy(run, combat, target, dmg, events, fx);
  }
  if (fx.block || fx.blockPerCard) {
    let amount = (fx.block || 0) + (fx.blockPerCard ? fx.blockPerCard * (combat.hand.length + 1) : 0);
    amount += combat.statuses.dexterity || 0;
    if (combat.statuses.frail) amount = Math.floor(amount * 0.75);
    combat.block += amount;
    events.push({ kind: 'block', target: 'player', amount });
    logLine(combat, 'Gained ' + amount + ' Block.');
  }
  if (fx.vuln && target) addStatus(target.statuses, 'vulnerable', fx.vuln);
  if (fx.weak && target) addStatus(target.statuses, 'weak', fx.weak);
  if (fx.poison && target) {
    addStatus(target.statuses, 'poison', fx.poison);
    events.push({ kind: 'status', target, text: 'Poison +' + fx.poison, color: '#7fb069' });
  }
  if (fx.vulnerableAll) for (const e of alive) addStatus(e.statuses, 'vulnerable', fx.vulnerableAll);
  if (fx.weakAll) for (const e of alive) addStatus(e.statuses, 'weak', fx.weakAll);
  if (fx.strength) addStatus(combat.statuses, 'strength', fx.strength);
  if (fx.dexterity) addStatus(combat.statuses, 'dexterity', fx.dexterity);
  if (fx.thorns) addStatus(combat.statuses, 'thorns', fx.thorns);
  if (fx.regen) addStatus(combat.statuses, 'regen', fx.regen);
  if (fx.maxHp) {
    run.maxHp += fx.maxHp;
    heal(run, fx.maxHp);
  }
  if (fx.energyPerTurn) combat.energyPerTurn += fx.energyPerTurn;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.selfDamage) {
    run.hp -= fx.selfDamage;
    events.push({ kind: 'damage', target: 'player', amount: fx.selfDamage });
  }
  if (fx.heal) {
    const healed = heal(run, fx.heal);
    events.push({ kind: 'heal', target: 'player', amount: healed });
  }
  if (fx.draw) drawCards(run, combat, fx.draw, events);

  if (def.type === 'power' || fx.exhaust) combat.exhaust.push(inst);
  else combat.discard.push(inst);

  checkCombatEnd(run, combat, events);
  return true;
}

export function endPlayerTurn(run, combat, events) {
  if (combat.over) return;
  // discard the hand, keeping Retain cards
  const kept = [];
  for (const inst of combat.hand) {
    if (cardDef(inst).fx.retain) kept.push(inst);
    else combat.discard.push(inst);
  }
  combat.hand = kept;

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || run.hp <= 0) continue;
    enemy.block = 0;
    const move = enemy.intent;
    enemy.lunge = 1;
    events.push({ kind: 'enemyAct', target: enemy, move });
    if (move.kind === 'attack' || move.kind === 'attackMulti') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (enemy.hp <= 0 || run.hp <= 0) break;
        const dmg = attackDamage(enemy.statuses, combat.statuses, move.dmg);
        hurtPlayer(run, combat, dmg, events, enemy);
      }
      logLine(combat, enemy.name + ' uses ' + move.label + '.');
    } else if (move.kind === 'block') {
      enemy.block += move.amount;
      events.push({ kind: 'block', target: enemy, amount: move.amount });
      logLine(combat, enemy.name + ' gains ' + move.amount + ' Block.');
    } else if (move.kind === 'buff') {
      if (move.strength) addStatus(enemy.statuses, 'strength', move.strength);
      if (move.thorns) addStatus(enemy.statuses, 'thorns', move.thorns);
      if (move.block) enemy.block += move.block;
      events.push({ kind: 'status', target: enemy, text: move.label, color: '#ffc857' });
      logLine(combat, enemy.name + ' uses ' + move.label + '.');
    } else if (move.kind === 'debuff') {
      if (move.weak) addStatus(combat.statuses, 'weak', move.weak);
      if (move.vulnerable) addStatus(combat.statuses, 'vulnerable', move.vulnerable);
      if (move.frail) addStatus(combat.statuses, 'frail', move.frail);
      events.push({ kind: 'status', target: 'player', text: move.label, color: '#c8b6ff' });
      logLine(combat, enemy.name + ' uses ' + move.label + '.');
    } else if (move.kind === 'poison') {
      addStatus(combat.statuses, 'poison', move.amount);
      events.push({ kind: 'status', target: 'player', text: 'Poison +' + move.amount, color: '#7fb069' });
      logLine(combat, enemy.name + ' poisons you.');
    }
    chooseIntent(run, enemy);
  }

  // round-end status decay
  for (const key of ['vulnerable', 'weak', 'frail']) {
    if (combat.statuses[key]) addStatus(combat.statuses, key, -1);
    for (const e of combat.enemies) if (e.statuses[key]) addStatus(e.statuses, key, -1);
  }

  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    events.push({ kind: 'defeat' });
    return;
  }
  startPlayerTurn(run, combat, events);
}

export function checkCombatEnd(run, combat, events) {
  if (combat.over) return;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    events.push({ kind: 'defeat' });
    return;
  }
  if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: 'victory' });
  }
}

export function combatRewards(run, combat) {
  const elite = combat.nodeType === 'elite';
  const boss = combat.nodeType === 'boss';
  const gold = boss ? 120 : elite ? run.rng.int(45, 65) : run.rng.int(14, 28);
  const cardCount = 3 + (hasRelic(run, 'lucky_die') ? 1 : 0);
  return {
    gold,
    cards: rollCardRewards(run, cardCount, elite || boss),
    relic: elite || boss ? rollRelic(run) : (run.rng.chance(0.08) ? rollRelic(run) : null),
  };
}

// ------------------------------------------------------------------ shop & events
export function generateShop(run) {
  const cards = rollCardRewards(run, 5, false).map((inst) => ({
    inst,
    price: { common: 45, uncommon: 75, rare: 150 }[CARDS[inst.id].rarity] + run.rng.int(-5, 10),
    sold: false,
  }));
  const relicId = rollRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: run.rng.int(140, 190), sold: false } : null,
    removePrice: 75,
    removed: false,
    healPrice: 40,
    healed: false,
  };
}

export function pickEvent(run) {
  return run.rng.pick(EVENTS);
}

// Applies an event choice; returns a human-readable result line.
export function applyEventChoice(run, choice) {
  const fx = choice.fx || {};
  if (choice.needGold && run.gold < choice.needGold) return null;
  const notes = [];
  if (fx.gamble) {
    run.gold -= fx.gamble;
    if (run.rng.chance(0.5)) {
      const prize = Math.round(fx.gamble * 2.6);
      gainGold(run, prize);
      notes.push('The die lands even! You win ' + prize + ' Gold.');
    } else {
      notes.push('Odd. The goblin eats your ' + fx.gamble + ' Gold, grinning.');
    }
    return notes.join(' ');
  }
  if (fx.gold) {
    if (fx.gold > 0) notes.push('Gained ' + gainGold(run, fx.gold) + ' Gold.');
    else run.gold = Math.max(0, run.gold + fx.gold);
  }
  if (fx.heal) notes.push('Healed ' + heal(run, fx.heal) + ' HP.');
  if (fx.selfDamage) {
    run.hp -= fx.selfDamage;
    notes.push('Lost ' + fx.selfDamage + ' HP.');
  }
  if (fx.maxHp) {
    run.maxHp += fx.maxHp;
    if (fx.maxHp > 0) heal(run, fx.maxHp);
    run.hp = Math.min(run.hp, run.maxHp);
    notes.push((fx.maxHp > 0 ? 'Gained ' : 'Lost ') + Math.abs(fx.maxHp) + ' Max HP.');
  }
  if (fx.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.up);
    if (pool.length) {
      const card = run.rng.pick(pool);
      card.up = true;
      notes.push(CARDS[card.id].name + ' was upgraded!');
    }
  }
  if (fx.relic) {
    const id = rollRelic(run);
    if (id && grantRelic(run, id)) notes.push('Gained relic: ' + RELICS[id].name + '.');
    else notes.push('The bowl was empty.');
  }
  if (fx.cardRarity) {
    const card = randomCardOfRarity(run, fx.cardRarity);
    run.deck.push(card);
    notes.push('Added ' + CARDS[card.id].name + ' to your deck.');
  }
  if (!notes.length) notes.push('You move on, lantern held high.');
  return notes.join(' ');
}

export function scoreRun(run) {
  const s = run.stats;
  return Math.round(
    run.floor * 40 + s.fightsWon * 25 + s.elitesSlain * 80 +
    s.damageDealt + run.deck.length * 5 + run.relics.length * 60 +
    (run.won ? 500 : 0) + Math.max(0, run.hp) * 2,
  );
}
